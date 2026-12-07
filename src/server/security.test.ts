import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {
  ConcurrencyGate,
  SECURITY_LIMITS,
  assertSafePublicHttpsUrl,
  createCorsMiddleware,
  createDailyAiQuotaMiddleware,
  createMemoryRateLimitStore,
  createRateLimiter,
  extractClientIp,
  formatVietnameseDuration,
  getAsiaHoChiMinhDayWindow,
  isAllowedDriveVideoHost,
  isAllowedExtractedStreamHost,
  isAllowedGooglePhotosPageHost,
  isAllowedRequestOrigin,
  isPrivateOrReservedIp,
  parseAiDailyQuotaLimit,
  parseAllowedOrigins,
  parseTrustProxySetting,
  resolveViteAllowedHosts,
  sanitizeChatHistory,
  validateBatchTextsInput,
  withTimeout,
} from './security.ts';

function createMockResponse() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let jsonBody: unknown = undefined;
  let ended = false;
  const res = {
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      jsonBody = body;
      ended = true;
      return this;
    },
    end() {
      ended = true;
      return this;
    },
  } as unknown as express.Response;
  return {
    res,
    getStatus: () => statusCode,
    getJson: () => jsonBody,
    getHeaders: () => headers,
    isEnded: () => ended,
  };
}

test('isPrivateOrReservedIp blocks loopback, RFC1918, CGNAT, link-local, and IPv6 private ranges', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('172.16.5.4'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('100.64.0.1'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('142.250.190.46'), false);
});

test('assertSafePublicHttpsUrl enforces https, rejects credentials, internal hostnames, and private DNS', async () => {
  await assert.rejects(() => assertSafePublicHttpsUrl('http://example.com/a.jpg'));
  await assert.rejects(() => assertSafePublicHttpsUrl('https://user:pass@example.com/a.jpg'));
  await assert.rejects(() => assertSafePublicHttpsUrl('https://localhost/secret'));
  await assert.rejects(() => assertSafePublicHttpsUrl('https://metadata.internal/latest'));
  await assert.rejects(() =>
    assertSafePublicHttpsUrl('https://spoof.example.com/img.png', async () => [{ address: '127.0.0.1' }])
  );

  const ok = await assertSafePublicHttpsUrl('https://lh3.googleusercontent.com/abc', async () => [
    { address: '142.250.190.46' },
  ]);
  assert.equal(ok.hostname, 'lh3.googleusercontent.com');
});

test('Google Photos host and extracted stream host allowlists strictly permit only expected domains', () => {
  assert.equal(isAllowedGooglePhotosPageHost('photos.app.goo.gl'), true);
  assert.equal(isAllowedGooglePhotosPageHost('photos.google.com'), true);
  assert.equal(isAllowedGooglePhotosPageHost('lh3.googleusercontent.com'), true);
  assert.equal(isAllowedGooglePhotosPageHost('evil-photos.google.com.attacker.tld'), false);

  assert.equal(isAllowedExtractedStreamHost('video-downloads.googleusercontent.com'), true);
  assert.equal(isAllowedExtractedStreamHost('rr1---sn-abc.googlevideo.com'), true);
  assert.equal(isAllowedExtractedStreamHost('169.254.169.254'), false);
  assert.equal(isAllowedExtractedStreamHost('attacker.com'), false);
});

test('validateBatchTextsInput enforces max item chars, total chars, and max item count', () => {
  const ok = validateBatchTextsInput(['Xin chào', '  ', 123, 'Trang chủ']);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.deepEqual(ok.texts, ['Xin chào', 'Trang chủ']);
  }

  const tooLongItem = validateBatchTextsInput(['a'.repeat(SECURITY_LIMITS.TRANSLATE_BATCH_MAX_ITEM_CHARS + 1)]);
  assert.equal(tooLongItem.ok, false);

  const tooBigTotal = validateBatchTextsInput(
    Array.from({ length: 30 }, () => 'a'.repeat(400))
  );
  assert.equal(tooBigTotal.ok, false);
});

test('sanitizeChatHistory bounds individual turns and total budget while enforcing user-first alternation', () => {
  const turns = sanitizeChatHistory(
    [
      { sender: 'bot', text: 'Ignored leading bot message' },
      { sender: 'user', text: 'Hello' },
      { sender: 'user', text: 'Second user line' },
      { sender: 'bot', text: 'x'.repeat(5000) },
    ],
    'Final question'
  );
  assert.equal(turns[0].role, 'user');
  assert.equal(turns[1].role, 'model');
  assert.ok(turns[1].parts[0].text.length <= SECURITY_LIMITS.CHAT_MAX_HISTORY_ITEM_CHARS);
  assert.equal(turns[turns.length - 1].role, 'user');
  assert.equal(turns[turns.length - 1].parts[0].text, 'Final question');
});

test('createRateLimiter throttles requests past window max and resets after window expiry', () => {
  let fakeNow = 1000;
  const store = createMemoryRateLimitStore();
  const middleware = createRateLimiter({
    bucket: 'test',
    windowMs: 5000,
    maxRequests: 2,
    store,
    now: () => fakeNow,
  });

  const invoke = () => {
    let nextCalled = false;
    const mockRes = createMockResponse();
    const req = { headers: {}, ip: '1.2.3.4' } as unknown as express.Request;
    middleware(req, mockRes.res, (() => {
      nextCalled = true;
    }) as express.NextFunction);
    return { nextCalled, statusCode: mockRes.getStatus(), headers: mockRes.getHeaders() };
  };

  assert.equal(invoke().nextCalled, true);
  assert.equal(invoke().nextCalled, true);
  const blocked = invoke();
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.statusCode, 429);
  assert.ok(Number(blocked.headers['retry-after']) >= 1);

  fakeNow += 6000;
  assert.equal(invoke().nextCalled, true);
});

test('withTimeout rejects slow promises and ConcurrencyGate caps concurrent acquisitions', async () => {
  await assert.rejects(
    () => withTimeout(new Promise((r) => setTimeout(r, 80)), 15, 'SlowTask'),
    /SlowTask timed out/
  );

  const gate = new ConcurrencyGate(2);
  assert.equal(gate.tryAcquire(), true);
  assert.equal(gate.tryAcquire(), true);
  assert.equal(gate.tryAcquire(), false);
  gate.release();
  assert.equal(gate.tryAcquire(), true);
});

test('parseAllowedOrigins normalizes valid HTTP/HTTPS origins and rejects wildcards or malformed inputs', () => {
  const parsed = parseAllowedOrigins(
    ' https://Portal.Example.COM/ , http://localhost:5173, * , *.example.com , ftp://bad.tld , https://bad.com/subpath , https://user:pass@evil.tld '
  );
  assert.deepEqual(parsed.origins, ['https://portal.example.com', 'http://localhost:5173']);
  assert.deepEqual(parsed.invalid, [
    '*',
    '*.example.com',
    'ftp://bad.tld',
    'https://bad.com/subpath',
    'https://user:pass@evil.tld',
  ]);
});

test('extractClientIp ignores client-spoofable X-Forwarded-For and enforces origin/host/proxy checks', () => {
  const spoofedReq = {
    headers: { 'x-forwarded-for': '203.0.113.99' },
    ip: '::ffff:198.51.100.10',
  } as unknown as express.Request;
  assert.equal(extractClientIp(spoofedReq), '198.51.100.10');

  assert.equal(isAllowedDriveVideoHost('drive.usercontent.google.com'), true);
  assert.equal(isAllowedDriveVideoHost('lh3.googleusercontent.com'), true);
  assert.equal(isAllowedDriveVideoHost('evil.example.com'), false);

  const sameOriginReq = {
    headers: { origin: 'https://portal.example.com', host: 'portal.example.com' },
  } as unknown as express.Request;
  assert.equal(isAllowedRequestOrigin(sameOriginReq, [], true, { trustProxy: false }), true);

  // Port mismatch must be rejected
  const mismatchPortReq = {
    headers: { origin: 'https://portal.example.com:8443', host: 'portal.example.com' },
  } as unknown as express.Request;
  assert.equal(isAllowedRequestOrigin(mismatchPortReq, [], true, { trustProxy: false }), false);

  // Untrusted proxy must ignore spoofed X-Forwarded-Host
  const spoofedForwardedHostReq = {
    headers: {
      origin: 'https://attacker.tld',
      host: 'portal.example.com',
      'x-forwarded-host': 'attacker.tld',
    },
  } as unknown as express.Request;
  assert.equal(isAllowedRequestOrigin(spoofedForwardedHostReq, [], true, { trustProxy: false }), false);
  // When proxy IS trusted, forwarded host matches valid proxy chain
  assert.equal(isAllowedRequestOrigin(spoofedForwardedHostReq, [], true, { trustProxy: true }), true);

  // Origin: null + valid Referer must still be rejected
  const nullOriginReq = {
    headers: {
      origin: 'null',
      referer: 'https://portal.example.com/',
      host: 'portal.example.com',
    },
  } as unknown as express.Request;
  assert.equal(isAllowedRequestOrigin(nullOriginReq, [], true, { trustProxy: false }), false);

  const crossOriginReq = {
    headers: { origin: 'https://attacker.tld', host: 'portal.example.com' },
  } as unknown as express.Request;
  assert.equal(isAllowedRequestOrigin(crossOriginReq, [], true, { trustProxy: false }), false);
  assert.equal(
    isAllowedRequestOrigin(crossOriginReq, ['https://attacker.tld'], true, { trustProxy: false }),
    true
  );
  // Wildcard in allowlist must never pass
  assert.equal(isAllowedRequestOrigin(crossOriginReq, ['*'], true, { trustProxy: false }), false);
});

test('createCorsMiddleware handles strict allowlist headers and OPTIONS preflight cleanly', () => {
  const middleware = createCorsMiddleware({
    allowedOrigins: ['https://frontend.example.com'],
    trustProxy: false,
    isProduction: true,
  });

  // Allowed preflight
  {
    let nextCalled = false;
    const mockRes = createMockResponse();
    const req = {
      method: 'OPTIONS',
      headers: { origin: 'https://frontend.example.com', host: 'api.example.com' },
    } as unknown as express.Request;
    middleware(req, mockRes.res, (() => {
      nextCalled = true;
    }) as express.NextFunction);
    assert.equal(nextCalled, false);
    assert.equal(mockRes.getStatus(), 204);
    assert.equal(mockRes.getHeaders()['access-control-allow-origin'], 'https://frontend.example.com');
    assert.equal(mockRes.getHeaders()['access-control-allow-credentials'], 'true');
  }

  // Disallowed preflight
  {
    let nextCalled = false;
    const mockRes = createMockResponse();
    const req = {
      method: 'OPTIONS',
      headers: { origin: 'https://evil.example.com', host: 'api.example.com' },
    } as unknown as express.Request;
    middleware(req, mockRes.res, (() => {
      nextCalled = true;
    }) as express.NextFunction);
    assert.equal(nextCalled, false);
    assert.equal(mockRes.getStatus(), 403);
    assert.equal(mockRes.getHeaders()['access-control-allow-origin'], undefined);
  }
});

test('parseTrustProxySetting converts bool, hop counts, IP/CIDR lists and rejects invalid values safely', () => {
  assert.deepEqual(parseTrustProxySetting(undefined), { value: false, valid: true, isTrusted: false });
  assert.deepEqual(parseTrustProxySetting('false'), { value: false, valid: true, isTrusted: false });
  assert.deepEqual(parseTrustProxySetting('true'), { value: true, valid: true, isTrusted: true });
  assert.deepEqual(parseTrustProxySetting('0'), { value: false, valid: true, isTrusted: false });
  assert.deepEqual(parseTrustProxySetting('1'), { value: 1, valid: true, isTrusted: true });
  assert.deepEqual(parseTrustProxySetting('2'), { value: 2, valid: true, isTrusted: true });
  assert.deepEqual(parseTrustProxySetting('10.0.0.1'), {
    value: '10.0.0.1',
    valid: true,
    isTrusted: true,
  });
  assert.deepEqual(parseTrustProxySetting('10.0.0.0/8'), {
    value: '10.0.0.0/8',
    valid: true,
    isTrusted: true,
  });
  assert.deepEqual(parseTrustProxySetting('10.0.0.1, 172.16.0.0/12, loopback'), {
    value: ['10.0.0.1', '172.16.0.0/12', 'loopback'],
    valid: true,
    isTrusted: true,
  });

  for (const invalidInput of ['yes', '-1', '99', '999.0.0.1', '10.0.0.0/33', '*,10.0.0.1']) {
    const res = parseTrustProxySetting(invalidInput);
    assert.equal(res.valid, false);
    assert.equal(res.value, false);
    assert.equal(res.isTrusted, false);
  }
});

test('resolveViteAllowedHosts preserves defaults/URLs/DISABLE_HMR and rejects unsafe host tokens', () => {
  const devHosts = resolveViteAllowedHosts({
    APP_URL: 'https://portal.example.com:8443/app',
    SHARED_APP_URL: 'https://shared.example.org',
    VITE_ALLOWED_HOSTS: ' preview.example.com , .internal.example.com , * , true , *.bad.com , http://bad-url.com , bad host ',
    DISABLE_HMR: 'false',
  });
  assert.deepEqual(devHosts, [
    'localhost',
    '127.0.0.1',
    '::1',
    'portal.example.com',
    'shared.example.org',
    'preview.example.com',
    '.internal.example.com',
  ]);
  assert.equal(devHosts.includes('.run.app'), false);

  const previewHosts = resolveViteAllowedHosts({
    DISABLE_HMR: 'true',
    VITE_ALLOWED_HOSTS: '*',
  });
  assert.ok(previewHosts.includes('.run.app'));
  assert.ok(previewHosts.includes('.usercontent.goog'));
  assert.equal(previewHosts.includes('*'), false);
});

test('parseAiDailyQuotaLimit and Asia/Ho_Chi_Minh daily window handle limits & midnight reset accurately', () => {
  assert.deepEqual(parseAiDailyQuotaLimit(undefined), { limit: 100, valid: true });
  assert.deepEqual(parseAiDailyQuotaLimit('100'), { limit: 100, valid: true });
  assert.equal(parseAiDailyQuotaLimit('0').valid, false);
  assert.equal(parseAiDailyQuotaLimit('-10').valid, false);
  assert.equal(parseAiDailyQuotaLimit('abc').valid, false);

  // 2026-12-06 23:55:00 Asia/Ho_Chi_Minh == 2026-12-06T16:55:00.000Z
  const beforeMidnight = Date.UTC(2026, 11, 6, 16, 55, 0);
  const w1 = getAsiaHoChiMinhDayWindow(beforeMidnight);
  assert.equal(w1.dayKey, '2026-12-06');
  assert.equal(w1.retryAfterSec, 300);
  assert.equal(formatVietnameseDuration(w1.retryAfterSec), '5 phút');

  // 2026-12-07 00:00:00 Asia/Ho_Chi_Minh == 2026-12-06T17:00:00.000Z
  const atMidnight = Date.UTC(2026, 11, 6, 17, 0, 0);
  const w2 = getAsiaHoChiMinhDayWindow(atMidnight);
  assert.equal(w2.dayKey, '2026-12-07');
  assert.equal(w2.retryAfterSec, 86400);
});

test('createDailyAiQuotaMiddleware shares single daily IP quota, guards double-count, and resets at 00:00 Asia/Ho_Chi_Minh', () => {
  // Start at 2026-12-06 23:50:00 Asia/Ho_Chi_Minh (10 mins before reset)
  let fakeNow = Date.UTC(2026, 11, 6, 16, 50, 0);
  const store = createMemoryRateLimitStore();
  const quotaMiddleware = createDailyAiQuotaMiddleware({
    bucket: 'ai-daily',
    maxDailyRequests: 4,
    store,
    now: () => fakeNow,
  });

  const callEndpoint = (ip: string, reuseReq?: express.Request) => {
    let nextCalled = false;
    const mockRes = createMockResponse();
    const req =
      reuseReq ??
      ({
        headers: {},
        ip,
      } as unknown as express.Request);
    quotaMiddleware(req, mockRes.res, (() => {
      nextCalled = true;
    }) as express.NextFunction);
    return { req, nextCalled, status: mockRes.getStatus(), body: mockRes.getJson(), headers: mockRes.getHeaders() };
  };

  // Same IP across 4 different logical AI calls shares 1 quota of 4
  const first = callEndpoint('198.51.100.1');
  assert.equal(first.nextCalled, true);
  assert.equal(first.headers['x-ratelimit-remaining'], '3');

  // Invoking middleware twice on SAME request object must NOT count twice
  const doubleGuard = callEndpoint('198.51.100.1', first.req);
  assert.equal(doubleGuard.nextCalled, true);
  assert.equal(store.get('ai-daily::2026-12-06::198.51.100.1')?.count, 1);

  assert.equal(callEndpoint('198.51.100.1').nextCalled, true); // #2
  assert.equal(callEndpoint('198.51.100.1').nextCalled, true); // #3
  assert.equal(callEndpoint('198.51.100.1').nextCalled, true); // #4

  // #5 from same IP is rejected with 429 + Vietnamese message + remaining time
  const blocked = callEndpoint('198.51.100.1');
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers['retry-after'], '600');
  assert.equal(blocked.headers['x-ratelimit-remaining'], '0');
  const blockedPayload = blocked.body as {
    error: string;
    quotaExceeded: boolean;
    timezone: string;
    retryAfterSec: number;
  };
  assert.equal(blockedPayload.quotaExceeded, true);
  assert.equal(blockedPayload.timezone, 'Asia/Ho_Chi_Minh');
  assert.equal(blockedPayload.retryAfterSec, 600);
  assert.match(blockedPayload.error, /100|4 lượt gọi AI trong ngày/);
  assert.match(blockedPayload.error, /00:00/);

  // Different IP has independent quota
  assert.equal(callEndpoint('198.51.100.2').nextCalled, true);

  // Advance clock past 00:00:00 Asia/Ho_Chi_Minh (next day) -> quota resets cleanly
  fakeNow = Date.UTC(2026, 11, 6, 17, 0, 5);
  const afterReset = callEndpoint('198.51.100.1');
  assert.equal(afterReset.nextCalled, true);
  assert.equal(afterReset.headers['x-ratelimit-remaining'], '3');
});
