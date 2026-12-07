import dns from 'node:dns/promises';
import net from 'node:net';
import type { Request, Response, NextFunction, RequestHandler } from 'express';

export const SECURITY_LIMITS = {
  TTS_MAX_TEXT_CHARS: 1200,
  TRANSLATE_MAX_TEXT_CHARS: 4000,
  TRANSLATE_BATCH_MAX_ITEMS: 45,
  TRANSLATE_BATCH_MAX_ITEM_CHARS: 500,
  TRANSLATE_BATCH_MAX_TOTAL_CHARS: 10000,
  CHAT_MAX_MESSAGE_CHARS: 2000,
  CHAT_MAX_HISTORY_ITEMS: 10,
  CHAT_MAX_HISTORY_ITEM_CHARS: 1200,
  CHAT_MAX_TOTAL_CHARS: 8000,
  GEMINI_TIMEOUT_MS: 18000,
  GEMINI_MAX_CONCURRENT: 8,
  PHOTOS_TIMEOUT_MS: 10000,
  AI_RATE_WINDOW_MS: 60_000,
  AI_RATE_MAX_REQUESTS: 30,
  MEDIA_RATE_WINDOW_MS: 60_000,
  MEDIA_RATE_MAX_REQUESTS: 90,
  AI_DAILY_QUOTA_DEFAULT: 100,
  AI_DAILY_QUOTA_MAX: 1_000_000,
  AI_QUOTA_TIMEZONE: 'Asia/Ho_Chi_Minh',
  TRUST_PROXY_MAX_HOPS: 20,
} as const;

export interface RateLimitRecord {
  count: number;
  resetAt: number;
}

export interface RateLimitStore {
  get(key: string): RateLimitRecord | undefined;
  set(key: string, record: RateLimitRecord): void;
  delete(key: string): void;
  entries(): IterableIterator<[string, RateLimitRecord]>;
  readonly size: number;
}

export function createMemoryRateLimitStore(maxEntries = 5000): RateLimitStore {
  const map = new Map<string, RateLimitRecord>();
  return {
    get: (key) => map.get(key),
    set: (key, record) => {
      if (map.size >= maxEntries && !map.has(key)) {
        const oldestKey = map.keys().next().value;
        if (oldestKey) map.delete(oldestKey);
      }
      map.set(key, record);
    },
    delete: (key) => {
      map.delete(key);
    },
    entries: () => map.entries(),
    get size() {
      return map.size;
    },
  };
}

export interface RateLimitOptions {
  bucket: string;
  windowMs: number;
  maxRequests: number;
  store?: RateLimitStore;
  now?: () => number;
  onLimit?: (req: Request, res: Response, retryAfterSec: number) => void;
}

export function extractClientIp(req: Request): string {
  const raw = req.ip || req.socket?.remoteAddress || 'unknown';
  return raw.replace(/^::ffff:/i, '');
}

export function createRateLimiter(options: RateLimitOptions) {
  const store = options.store ?? createMemoryRateLimitStore();
  const nowFn = options.now ?? (() => Date.now());
  let ops = 0;

  const pruneExpired = (now: number) => {
    for (const [k, rec] of store.entries()) {
      if (rec.resetAt <= now) {
        store.delete(k);
      }
    }
  };

  return function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
    const now = nowFn();
    ops += 1;
    if (ops % 100 === 0) {
      pruneExpired(now);
    }

    const key = `${options.bucket}::${extractClientIp(req)}`;
    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      if (options.onLimit) {
        options.onLimit(req, res, retryAfterSec);
        return;
      }
      res.status(429).json({
        error: 'Quá nhiều yêu cầu từ địa chỉ này. Vui lòng thử lại sau ít phút.',
        retryAfterSec,
      });
      return;
    }

    existing.count += 1;
    store.set(key, existing);
    next();
  };
}

export type TrustProxySetting = boolean | number | string | string[];

export interface ParsedTrustProxyResult {
  value: TrustProxySetting;
  valid: boolean;
  isTrusted: boolean;
  reason?: string;
}

const EXPRESS_TRUST_PROXY_PRESETS = new Set(['loopback', 'linklocal', 'uniquelocal']);

function isValidTrustProxyIpOrCidr(token: string): boolean {
  if (!token) return false;
  if (EXPRESS_TRUST_PROXY_PRESETS.has(token.toLowerCase())) {
    return true;
  }
  if (token.includes('/')) {
    const parts = token.split('/');
    if (parts.length !== 2) return false;
    const [ipPart, prefixPart] = parts;
    if (!/^\d+$/.test(prefixPart)) return false;
    const prefix = Number(prefixPart);
    const ipVersion = net.isIP(ipPart);
    if (ipVersion === 4) {
      return prefix >= 0 && prefix <= 32;
    }
    if (ipVersion === 6) {
      return prefix >= 0 && prefix <= 128;
    }
    return false;
  }
  return net.isIP(token) !== 0;
}

export function parseTrustProxySetting(raw: string | undefined): ParsedTrustProxyResult {
  if (raw === undefined || raw.trim() === '') {
    return { value: false, valid: true, isTrusted: false };
  }

  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'false') {
    return { value: false, valid: true, isTrusted: false };
  }

  if (lower === 'true') {
    return { value: true, valid: true, isTrusted: true };
  }

  if (/^\d+$/.test(trimmed)) {
    const hops = Number(trimmed);
    if (!Number.isSafeInteger(hops) || hops > SECURITY_LIMITS.TRUST_PROXY_MAX_HOPS) {
      return {
        value: false,
        valid: false,
        isTrusted: false,
        reason: `TRUST_PROXY hop count "${trimmed}" vượt quá giới hạn an toàn (0–${SECURITY_LIMITS.TRUST_PROXY_MAX_HOPS}).`,
      };
    }
    if (hops === 0) {
      return { value: false, valid: true, isTrusted: false };
    }
    return { value: hops, valid: true, isTrusted: true };
  }

  const tokens = trimmed
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (tokens.length === 0) {
    return {
      value: false,
      valid: false,
      isTrusted: false,
      reason: `TRUST_PROXY không hợp lệ: "${raw}".`,
    };
  }

  const normalizedTokens: string[] = [];
  for (const token of tokens) {
    if (!isValidTrustProxyIpOrCidr(token)) {
      return {
        value: false,
        valid: false,
        isTrusted: false,
        reason: `TRUST_PROXY chứa giá trị không hợp lệ: "${token}".`,
      };
    }
    normalizedTokens.push(
      EXPRESS_TRUST_PROXY_PRESETS.has(token.toLowerCase()) ? token.toLowerCase() : token
    );
  }

  return {
    value: normalizedTokens.length === 1 ? normalizedTokens[0] : normalizedTokens,
    valid: true,
    isTrusted: true,
  };
}

export interface ParsedAllowedOriginsResult {
  origins: string[];
  invalid: string[];
}

export function normalizeSingleAllowedOrigin(rawOrigin: string): string | null {
  const trimmed = rawOrigin.trim();
  if (!trimmed || trimmed.includes('*') || /\s/.test(trimmed)) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }
  if (parsed.username || parsed.password) {
    return null;
  }
  if (!parsed.hostname || parsed.hostname.includes('*')) {
    return null;
  }
  if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
    return null;
  }

  return parsed.origin.toLowerCase();
}

export function parseAllowedOrigins(raw: string | undefined): ParsedAllowedOriginsResult {
  if (!raw || !raw.trim()) {
    return { origins: [], invalid: [] };
  }

  const origins = new Set<string>();
  const invalid: string[] = [];

  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const normalized = normalizeSingleAllowedOrigin(trimmed);
    if (!normalized) {
      invalid.push(trimmed);
      continue;
    }
    origins.add(normalized);
  }

  return {
    origins: Array.from(origins),
    invalid,
  };
}

export function isValidHttpHostHeader(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /[\s,@/?#\\*]/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(`http://${trimmed}`);
    if (!parsed.hostname || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      return false;
    }
    if (parsed.port) {
      const portNum = Number(parsed.port);
      if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export interface OriginCheckOptions {
  trustProxy?: boolean;
}

function resolveRequestHostForProtocol(
  req: Request,
  protocol: 'http:' | 'https:',
  trustProxy: boolean
): { valid: boolean; host: string } {
  const rawForwarded = trustProxy ? req.headers['x-forwarded-host'] : undefined;
  let candidate = '';

  if (rawForwarded !== undefined) {
    if (Array.isArray(rawForwarded)) {
      return { valid: false, host: '' };
    }
    const firstForwarded = rawForwarded.split(',')[0]?.trim() || '';
    if (firstForwarded) {
      if (!isValidHttpHostHeader(firstForwarded)) {
        return { valid: false, host: '' };
      }
      candidate = firstForwarded;
    }
  }

  if (!candidate) {
    const rawHost = req.headers.host;
    if (Array.isArray(rawHost)) {
      return { valid: false, host: '' };
    }
    const hostHeader = (rawHost || '').trim();
    if (!hostHeader) {
      return { valid: true, host: '' };
    }
    if (!isValidHttpHostHeader(hostHeader)) {
      return { valid: false, host: '' };
    }
    candidate = hostHeader;
  }

  try {
    const normalized = new URL(`${protocol}//${candidate}`);
    return { valid: true, host: normalized.host.toLowerCase() };
  } catch {
    return { valid: false, host: '' };
  }
}

export function isAllowedRequestOrigin(
  req: Request,
  extraAllowedOrigins: readonly string[] = [],
  isProduction = process.env.NODE_ENV === 'production',
  options?: OriginCheckOptions
): boolean {
  let rawHeader = '';

  if (req.headers.origin !== undefined) {
    if (Array.isArray(req.headers.origin)) {
      return false;
    }
    const originHeader = req.headers.origin.trim();
    if (!originHeader || originHeader.toLowerCase() === 'null') {
      return false;
    }
    rawHeader = originHeader;
  } else if (req.headers.referer !== undefined) {
    if (Array.isArray(req.headers.referer)) {
      return false;
    }
    const refererHeader = req.headers.referer.trim();
    if (refererHeader) {
      rawHeader = refererHeader;
    }
  }

  // Requests without Origin or Referer (e.g. non-browser CLI/server calls) pass origin-CSRF boundary,
  // but absence of Origin never grants authentication.
  if (!rawHeader) {
    return true;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawHeader);
  } catch {
    return false;
  }

  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || parsed.username || parsed.password) {
    return false;
  }

  const parsedOrigin = parsed.origin.toLowerCase();
  if (parsedOrigin === 'null') {
    return false;
  }

  const normalizedExtra = extraAllowedOrigins
    .map((entry) => normalizeSingleAllowedOrigin(entry))
    .filter((entry): entry is string => Boolean(entry));

  if (normalizedExtra.includes(parsedOrigin)) {
    return true;
  }

  const trustProxy =
    options?.trustProxy !== undefined
      ? options.trustProxy
      : Boolean((req as { app?: { get?: (k: string) => unknown } }).app?.get?.('trust proxy'));

  const hostResult = resolveRequestHostForProtocol(req, parsed.protocol, trustProxy);
  if (!hostResult.valid) {
    return false;
  }

  if (hostResult.host && parsed.host.toLowerCase() === hostResult.host) {
    return true;
  }

  if (!isProduction) {
    const h = parsed.hostname.toLowerCase();
    if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]') {
      return true;
    }
  }

  return false;
}

export interface CorsMiddlewareOptions {
  allowedOrigins: readonly string[];
  trustProxy?: boolean;
  isProduction?: boolean;
}

export function createCorsMiddleware(options: CorsMiddlewareOptions): RequestHandler {
  const normalizedAllowlist = new Set(
    options.allowedOrigins
      .map((entry) => normalizeSingleAllowedOrigin(entry))
      .filter((entry): entry is string => Boolean(entry))
  );
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';

  return function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
    const rawOrigin = req.headers.origin;
    if (typeof rawOrigin === 'string' && rawOrigin.trim()) {
      res.setHeader('Vary', 'Origin');
      const normalizedOrigin = normalizeSingleAllowedOrigin(rawOrigin);
      if (normalizedOrigin && normalizedAllowlist.has(normalizedOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        res.setHeader('Access-Control-Max-Age', '600');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      }
    }

    if (req.method === 'OPTIONS') {
      const allowed = isAllowedRequestOrigin(req, Array.from(normalizedAllowlist), isProduction, {
        trustProxy: options.trustProxy,
      });
      if (!allowed) {
        res.status(403).json({ error: 'Origin không được phép truy cập API.' });
        return;
      }
      res.status(204).end();
      return;
    }

    next();
  };
}

function isValidViteAllowedHostToken(rawHost: string): string | null {
  const host = rawHost.trim().toLowerCase();
  if (!host) return null;
  if (
    host === '*' ||
    host === 'true' ||
    host === 'false' ||
    host.includes('*') ||
    host.includes('://') ||
    /[\s/:?#\\@]/.test(host)
  ) {
    return null;
  }

  // Allow Vite leading-dot subdomain wildcard syntax like ".internal.example.com"
  const candidate = host.startsWith('.') ? host.slice(1) : host;
  if (!candidate || candidate.startsWith('.') || candidate.endsWith('.') || candidate.includes('..')) {
    return null;
  }

  if (net.isIP(candidate)) {
    return host.startsWith('.') ? null : candidate;
  }

  const labels = candidate.split('.');
  if (labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    return null;
  }

  return host;
}

export function resolveViteAllowedHosts(env: Record<string, string | undefined> = process.env): string[] {
  const hosts = new Set<string>(['localhost', '127.0.0.1', '::1']);

  const addHostFromUrl = (rawUrl: string | undefined) => {
    if (!rawUrl) return;
    try {
      const parsed = new URL(rawUrl);
      if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
        hosts.add(parsed.hostname.toLowerCase());
      }
    } catch {
      // Ignore malformed URL env values
    }
  };

  addHostFromUrl(env.APP_URL);
  addHostFromUrl(env.SHARED_APP_URL);

  const rawHosts = env.VITE_ALLOWED_HOSTS || '';
  for (const part of rawHosts.split(',')) {
    const validHost = isValidViteAllowedHostToken(part);
    if (validHost) {
      hosts.add(validHost);
    }
  }

  // In hosted AI Studio preview environments (where DISABLE_HMR=true),
  // permit Google Cloud Run / AI Studio preview host suffixes explicitly
  // rather than using an unrestricted `allowedHosts: true`.
  if (env.DISABLE_HMR === 'true') {
    hosts.add('.run.app');
    hosts.add('.usercontent.goog');
  }

  return Array.from(hosts);
}

const ASIA_HCM_OFFSET_MS = 7 * 60 * 60 * 1000;

export function parseAiDailyQuotaLimit(
  raw: string | undefined,
  fallbackLimit: number = SECURITY_LIMITS.AI_DAILY_QUOTA_DEFAULT
): { limit: number; valid: boolean; reason?: string } {
  if (raw === undefined || raw.trim() === '') {
    return { limit: fallbackLimit, valid: true };
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return {
      limit: fallbackLimit,
      valid: false,
      reason: `AI_DAILY_QUOTA_PER_IP="${raw}" không hợp lệ; dùng giá trị mặc định ${fallbackLimit}.`,
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > SECURITY_LIMITS.AI_DAILY_QUOTA_MAX) {
    return {
      limit: fallbackLimit,
      valid: false,
      reason: `AI_DAILY_QUOTA_PER_IP="${raw}" phải trong khoảng 1–${SECURITY_LIMITS.AI_DAILY_QUOTA_MAX}; dùng mặc định ${fallbackLimit}.`,
    };
  }
  return { limit: parsed, valid: true };
}

export function getAsiaHoChiMinhDayWindow(nowMs: number = Date.now()): {
  dayKey: string;
  resetAt: number;
  retryAfterSec: number;
} {
  const shifted = new Date(nowMs + ASIA_HCM_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  const dayKey = `${year}-${month}-${day}`;
  const nextMidnightShifted = Date.UTC(year, shifted.getUTCMonth(), shifted.getUTCDate() + 1, 0, 0, 0, 0);
  const resetAt = nextMidnightShifted - ASIA_HCM_OFFSET_MS;
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - nowMs) / 1000));
  return { dayKey, resetAt, retryAfterSec };
}

export function formatVietnameseDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(1, Math.ceil(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours} giờ ${minutes} phút`;
  }
  if (hours > 0) {
    return `${hours} giờ`;
  }
  if (minutes > 0) {
    return `${minutes} phút`;
  }
  return `${seconds} giây`;
}

export interface DailyAiQuotaOptions {
  bucket?: string;
  maxDailyRequests: number;
  store?: RateLimitStore;
  now?: () => number;
}

export function createDailyAiQuotaMiddleware(options: DailyAiQuotaOptions): RequestHandler {
  const bucket = options.bucket ?? 'ai-daily';
  const maxDailyRequests = Math.max(1, Math.floor(options.maxDailyRequests));
  const store = options.store ?? createMemoryRateLimitStore();
  const nowFn = options.now ?? (() => Date.now());
  const countedRequests = new WeakSet<object>();
  let ops = 0;

  const pruneExpired = (now: number) => {
    for (const [key, rec] of store.entries()) {
      if (rec.resetAt <= now) {
        store.delete(key);
      }
    }
  };

  return function dailyAiQuotaMiddleware(req: Request, res: Response, next: NextFunction): void {
    // Bảo đảm một request không bao giờ bị trừ quota hai lần
    if (countedRequests.has(req)) {
      next();
      return;
    }

    const now = nowFn();
    ops += 1;
    if (ops % 100 === 0) {
      pruneExpired(now);
    }

    const { dayKey, resetAt, retryAfterSec } = getAsiaHoChiMinhDayWindow(now);
    const ip = extractClientIp(req);
    const key = `${bucket}::${dayKey}::${ip}`;
    const existing = store.get(key);

    res.setHeader('X-RateLimit-Limit', String(maxDailyRequests));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt });
      countedRequests.add(req);
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxDailyRequests - 1)));
      next();
      return;
    }

    if (existing.count >= maxDailyRequests) {
      const remainingTimeText = formatVietnameseDuration(retryAfterSec);
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        error: `Bạn đã sử dụng hết giới hạn ${maxDailyRequests} lượt gọi AI trong ngày cho địa chỉ IP này. Hệ thống sẽ đặt lại lúc 00:00 (giờ Việt Nam, còn ${remainingTimeText}).`,
        quotaExceeded: true,
        dailyLimit: maxDailyRequests,
        used: existing.count,
        remaining: 0,
        retryAfterSec,
        remainingTimeText,
        resetAt: new Date(resetAt).toISOString(),
        timezone: SECURITY_LIMITS.AI_QUOTA_TIMEZONE,
      });
      return;
    }

    existing.count += 1;
    store.set(key, existing);
    countedRequests.add(req);
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxDailyRequests - existing.count)));
    next();
  };
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label = 'Operation'
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class ConcurrencyGate {
  private active = 0;
  private readonly maxConcurrent: number;

  constructor(maxConcurrent: number) {
    this.maxConcurrent = maxConcurrent;
  }

  get activeCount(): number {
    return this.active;
  }

  tryAcquire(): boolean {
    if (this.active >= this.maxConcurrent) {
      return false;
    }
    this.active += 1;
    return true;
  }

  release(): void {
    this.active = Math.max(0, this.active - 1);
  }
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.replace(/^::ffff:/i, '');
  const version = net.isIP(normalized);
  if (version === 4) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const lower = normalized.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('ff')) {
      return true;
    }
    return false;
  }
  return true;
}

export async function assertSafePublicHttpsUrl(
  rawUrl: string,
  lookupFn: (hostname: string) => Promise<Array<{ address: string }>> = (h) =>
    dns.lookup(h, { all: true })
): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    throw new Error('Chỉ hỗ trợ URL HTTPS công khai hợp lệ.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost')
  ) {
    throw new Error('Không cho phép truy cập máy chủ nội bộ.');
  }
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error('Không cho phép địa chỉ IP nội bộ.');
    }
    return parsed;
  }
  const records = await lookupFn(hostname);
  if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
    throw new Error('Tên miền trỏ đến địa chỉ mạng không hợp lệ.');
  }
  return parsed;
}

export function isAllowedGooglePhotosPageHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'photos.app.goo.gl' ||
    lower === 'photos.google.com' ||
    lower.endsWith('.googleusercontent.com')
  );
}

export function isAllowedExtractedStreamHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower.endsWith('.googleusercontent.com') || lower.endsWith('.googlevideo.com');
}

export function isAllowedDriveVideoHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'drive.usercontent.google.com' ||
    lower === 'drive.google.com' ||
    lower.endsWith('.googleusercontent.com')
  );
}

export function validateBatchTextsInput(
  rawTexts: unknown,
  limits = {
    maxItems: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_ITEMS,
    maxItemChars: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_ITEM_CHARS,
    maxTotalChars: SECURITY_LIMITS.TRANSLATE_BATCH_MAX_TOTAL_CHARS,
  }
): { ok: true; texts: string[] } | { ok: false; error: string } {
  if (!Array.isArray(rawTexts)) {
    return { ok: true, texts: [] };
  }
  const texts: string[] = [];
  let totalChars = 0;

  for (const raw of rawTexts) {
    if (texts.length >= limits.maxItems) break;
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.length > limits.maxItemChars) {
      return {
        ok: false,
        error: `Mỗi chuỗi dịch tối đa ${limits.maxItemChars} ký tự.`,
      };
    }
    if (totalChars + trimmed.length > limits.maxTotalChars) {
      return {
        ok: false,
        error: `Tổng dung lượng dịch vượt quá giới hạn ${limits.maxTotalChars} ký tự.`,
      };
    }
    totalChars += trimmed.length;
    texts.push(trimmed);
  }

  return { ok: true, texts };
}

export interface ChatHistoryTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export function sanitizeChatHistory(
  rawHistory: unknown,
  currentMessage: string
): ChatHistoryTurn[] {
  const normalized: ChatHistoryTurn[] = [];
  const list = Array.isArray(rawHistory) ? rawHistory : [];
  let totalChars = currentMessage.length;

  for (const item of list.slice(-SECURITY_LIMITS.CHAT_MAX_HISTORY_ITEMS)) {
    if (!item || typeof item !== 'object') continue;
    const rawText = (item as { text?: unknown }).text;
    const rawSender = (item as { sender?: unknown }).sender;
    if (typeof rawText !== 'string') continue;
    const trimmed = rawText.trim().slice(0, SECURITY_LIMITS.CHAT_MAX_HISTORY_ITEM_CHARS);
    if (!trimmed) continue;
    if (totalChars + trimmed.length > SECURITY_LIMITS.CHAT_MAX_TOTAL_CHARS) {
      break;
    }
    totalChars += trimmed.length;

    const role: 'user' | 'model' = rawSender === 'user' ? 'user' : 'model';
    if (normalized.length === 0 && role === 'model') {
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${trimmed}`;
    } else {
      normalized.push({ role, parts: [{ text: trimmed }] });
    }
  }

  const lastTurn = normalized[normalized.length - 1];
  if (lastTurn && lastTurn.role === 'user') {
    lastTurn.parts[0].text = currentMessage;
  } else {
    normalized.push({ role: 'user', parts: [{ text: currentMessage }] });
  }

  return normalized;
}
