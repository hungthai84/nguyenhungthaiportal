/**
 * Executable Security Rules Specification & Dirty Dozen Payload Assertions
 * Aligned verbatim with firebase-blueprint.json & firestore.rules.
 *
 * Run via: npm run test:rules (or node --test firestore.rules.test.ts)
 * Note: Full Firestore Emulator execution requires Java + FIRESTORE_EMULATOR_HOST.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export interface DirtyDozenCase {
  id: number;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  attackVector: string;
  authContext: {
    uid: string | null;
    emailVerified: boolean;
  };
  payload: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const FIELD_CONSTRAINTS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX_LEN: 128,
  DISPLAY_NAME_MAX: 100,
  PHOTO_URL_MAX: 500,
  WALLPAPER_NAME_MAX: 120,
  WALLPAPER_VALUE_MAX: 2048,
  SENDER_NAME_MAX: 100,
  ORGANIZATION_MAX: 120,
  INQUIRY_MESSAGE_MIN: 5,
  INQUIRY_MESSAGE_MAX: 1500,
  INQUIRY_TAGS_MAX_COUNT: 5,
  INQUIRY_TAG_MAX_LEN: 32,
} as const;

export const SERVER_TIMESTAMP_SENTINEL = Symbol('SERVER_TIMESTAMP');

export function isValidId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= FIELD_CONSTRAINTS.ID_MAX_LEN &&
    FIELD_CONSTRAINTS.ID_PATTERN.test(id)
  );
}

export function isValidTagItem(tag: unknown): tag is string {
  return (
    typeof tag === 'string' &&
    tag.length >= 1 &&
    tag.length <= FIELD_CONSTRAINTS.INQUIRY_TAG_MAX_LEN
  );
}

export function isValidTagList(tags: unknown): boolean {
  if (!Array.isArray(tags) || tags.length > FIELD_CONSTRAINTS.INQUIRY_TAGS_MAX_COUNT) {
    return false;
  }
  for (let i = 0; i < 5; i += 1) {
    if (i < tags.length && !isValidTagItem(tags[i])) {
      return false;
    }
  }
  return true;
}

export const ACTIVE_CARD_STYLES = new Set([
  'liquid-glass',
  'dark-liquid-glass',
  'cowhide-leather',
  'light-cowhide-leather',
  'walnut-wood',
  'light-walnut-wood',
  'deep-ocean',
  'light-deep-ocean',
  'neumorphism-soft-ui',
  'dark-neumorphism-soft-ui',
  'flat-soft-ui',
  'dark-flat-soft-ui',
  'color-flat-soft-ui',
  'mica-fluent',
  'dark-mica-fluent',
]);

const UNSAFE_WALLPAPER_RE = /(javascript:|vbscript:|data:text\/html|data:image\/svg\+xml|<script|expression\()/i;

export function isSafeWallpaperValue(wpType: unknown, value: unknown): boolean {
  if (typeof wpType !== 'string' || typeof value !== 'string') return false;
  if (value.length < 1 || value.length > FIELD_CONSTRAINTS.WALLPAPER_VALUE_MAX) return false;
  if (UNSAFE_WALLPAPER_RE.test(value)) return false;
  if (wpType === 'video') {
    return /^https:\/\/[^\s'"<>]+$/i.test(value);
  }
  if (wpType === 'image') {
    return (
      /^https:\/\/[^\s'"<>]+$/i.test(value) ||
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value)
    );
  }
  return ['css', 'gradient', 'webgl'].includes(wpType);
}

function isValidUserPreferencesPayload(data: Record<string, unknown>, uid: string): boolean {
  const allowedKeys = new Set([
    'uid', 'displayName', 'photoUrl', 'cardStyle', 'surfaceDepth',
    'layerDepth', 'autoTimeTheme', 'language', 'activeWallpaperId', 'createdAt', 'updatedAt',
  ]);
  const requiredKeys = [
    'uid', 'displayName', 'photoUrl', 'cardStyle', 'surfaceDepth',
    'autoTimeTheme', 'language', 'activeWallpaperId', 'createdAt', 'updatedAt',
  ];
  const keys = Object.keys(data);
  if (keys.some((k) => !allowedKeys.has(k))) return false;
  if (requiredKeys.some((k) => !(k in data))) return false;
  if (typeof data.uid !== 'string' || !isValidId(data.uid) || data.uid !== uid) return false;
  if (
    typeof data.displayName !== 'string' ||
    data.displayName.length < 1 ||
    data.displayName.length > FIELD_CONSTRAINTS.DISPLAY_NAME_MAX
  ) {
    return false;
  }
  if (typeof data.photoUrl !== 'string' || data.photoUrl.length > FIELD_CONSTRAINTS.PHOTO_URL_MAX) {
    return false;
  }
  if (typeof data.cardStyle !== 'string' || !ACTIVE_CARD_STYLES.has(data.cardStyle)) return false;
  if (data.surfaceDepth !== 'flat' && data.surfaceDepth !== 'depth') return false;
  if (
    'layerDepth' in data &&
    (!Number.isInteger(data.layerDepth) || (data.layerDepth as number) < 0 || (data.layerDepth as number) > 200)
  ) {
    return false;
  }
  if (typeof data.autoTimeTheme !== 'boolean') return false;
  if (data.language !== 'auto' && data.language !== 'vi' && data.language !== 'en') return false;
  if (typeof data.activeWallpaperId !== 'string' || !isValidId(data.activeWallpaperId)) return false;
  return true;
}

export function evaluateRuleDecision(
  testCase: DirtyDozenCase,
  existingState?: {
    parentUserExists?: boolean;
    docOwnerId?: string;
    docStatus?: string;
    existingDoc?: Record<string, unknown>;
  }
): 'ALLOW' | 'PERMISSION_DENIED' {
  const { authContext, targetPath, operation, payload } = testCase;
  if (!authContext.uid) return 'PERMISSION_DENIED';

  if (targetPath === 'users' && operation === 'list') {
    return 'PERMISSION_DENIED';
  }

  const segments = targetPath.split('/');
  if (segments.some((s) => !isValidId(s))) {
    return 'PERMISSION_DENIED';
  }

  if ((operation === 'create' || operation === 'update' || operation === 'delete') && !authContext.emailVerified) {
    return 'PERMISSION_DENIED';
  }

  // /users/{userId}
  if (segments[0] === 'users' && segments.length === 2) {
    const userId = segments[1];
    if (userId !== authContext.uid) return 'PERMISSION_DENIED';
    if (operation === 'get' || operation === 'delete') return 'ALLOW';
    if (operation === 'create') {
      if (!isValidUserPreferencesPayload(payload, authContext.uid)) return 'PERMISSION_DENIED';
      if (payload.createdAt !== SERVER_TIMESTAMP_SENTINEL || payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
    if (operation === 'update') {
      const existingDoc = existingState?.existingDoc || {};
      const merged = { ...existingDoc, ...payload };
      if (!isValidUserPreferencesPayload(merged, authContext.uid)) return 'PERMISSION_DENIED';
      if (merged.uid !== existingDoc.uid || merged.createdAt !== existingDoc.createdAt) {
        return 'PERMISSION_DENIED';
      }
      if (payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) return 'PERMISSION_DENIED';
      const changed = Object.keys(payload);
      const profileKeys = new Set(['displayName', 'photoUrl', 'updatedAt']);
      const uiKeys = new Set([
        'cardStyle', 'surfaceDepth', 'layerDepth', 'autoTimeTheme', 'language', 'activeWallpaperId', 'updatedAt',
      ]);
      const validAction =
        changed.every((k) => profileKeys.has(k)) || changed.every((k) => uiKeys.has(k));
      return validAction ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  // /users/{userId}/wallpapers/{wallpaperId}
  if (segments[0] === 'users' && segments[2] === 'wallpapers' && segments.length === 4) {
    const userId = segments[1];
    if (userId !== authContext.uid) return 'PERMISSION_DENIED';
    if (!existingState?.parentUserExists) return 'PERMISSION_DENIED';
    if (operation === 'get' || operation === 'delete') return 'ALLOW';
    if (operation === 'create') {
      const reqKeys = ['ownerId', 'name', 'wallpaperType', 'value', 'createdAt', 'updatedAt'];
      const keys = Object.keys(payload);
      if (reqKeys.some((k) => !(k in payload)) || keys.some((k) => !reqKeys.includes(k))) {
        return 'PERMISSION_DENIED';
      }
      if (payload.ownerId !== authContext.uid) return 'PERMISSION_DENIED';
      if (typeof payload.name !== 'string' || payload.name.length < 1 || payload.name.length > FIELD_CONSTRAINTS.WALLPAPER_NAME_MAX) {
        return 'PERMISSION_DENIED';
      }
      if (!isSafeWallpaperValue(payload.wallpaperType, payload.value)) return 'PERMISSION_DENIED';
      if (payload.createdAt !== SERVER_TIMESTAMP_SENTINEL || payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
    if (operation === 'update') {
      const changed = Object.keys(payload);
      const allowedUpdate = new Set(['name', 'wallpaperType', 'value', 'updatedAt']);
      if (changed.some((k) => !allowedUpdate.has(k))) return 'PERMISSION_DENIED';
      const merged = { ...(existingState?.existingDoc || {}), ...payload };
      if (!isSafeWallpaperValue(merged.wallpaperType, merged.value)) return 'PERMISSION_DENIED';
      if (payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  // /inquiries/{inquiryId}
  if (segments[0] === 'inquiries' && segments.length === 2) {
    if (operation === 'get' || operation === 'delete') {
      return existingState?.docOwnerId === authContext.uid ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (operation === 'create') {
      const reqKeys = [
        'authorId', 'senderName', 'organization', 'topic', 'message', 'tags', 'status', 'createdAt', 'updatedAt',
      ];
      const keys = Object.keys(payload);
      if (reqKeys.some((k) => !(k in payload)) || keys.some((k) => !reqKeys.includes(k))) {
        return 'PERMISSION_DENIED';
      }
      if (payload.authorId !== authContext.uid || payload.status !== 'submitted') return 'PERMISSION_DENIED';
      if (
        typeof payload.senderName !== 'string' ||
        payload.senderName.length < 1 ||
        payload.senderName.length > FIELD_CONSTRAINTS.SENDER_NAME_MAX
      ) {
        return 'PERMISSION_DENIED';
      }
      if (typeof payload.organization !== 'string' || payload.organization.length > FIELD_CONSTRAINTS.ORGANIZATION_MAX) {
        return 'PERMISSION_DENIED';
      }
      if (!['recruitment', 'cx_advisory', 'project_collab', 'other'].includes(String(payload.topic))) {
        return 'PERMISSION_DENIED';
      }
      if (
        typeof payload.message !== 'string' ||
        payload.message.length < FIELD_CONSTRAINTS.INQUIRY_MESSAGE_MIN ||
        payload.message.length > FIELD_CONSTRAINTS.INQUIRY_MESSAGE_MAX
      ) {
        return 'PERMISSION_DENIED';
      }
      if (!isValidTagList(payload.tags)) return 'PERMISSION_DENIED';
      if (payload.createdAt !== SERVER_TIMESTAMP_SENTINEL || payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
    if (operation === 'update') {
      if (existingState?.docOwnerId !== authContext.uid) return 'PERMISSION_DENIED';
      if (existingState?.docStatus === 'archived') return 'PERMISSION_DENIED';
      if (payload.updatedAt !== SERVER_TIMESTAMP_SENTINEL) return 'PERMISSION_DENIED';
      const changed = Object.keys(payload);
      const editKeys = new Set(['senderName', 'organization', 'topic', 'message', 'tags', 'updatedAt']);
      const archiveKeys = new Set(['status', 'updatedAt']);
      if (payload.status === 'archived') {
        return changed.every((k) => archiveKeys.has(k)) ? 'ALLOW' : 'PERMISSION_DENIED';
      }
      if (changed.some((k) => !editKeys.has(k))) return 'PERMISSION_DENIED';
      if ('tags' in payload && !isValidTagList(payload.tags)) return 'PERMISSION_DENIED';
      if (
        'message' in payload &&
        (typeof payload.message !== 'string' ||
          payload.message.length < FIELD_CONSTRAINTS.INQUIRY_MESSAGE_MIN ||
          payload.message.length > FIELD_CONSTRAINTS.INQUIRY_MESSAGE_MAX)
      ) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
  }

  return 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    targetPath: 'users/userA',
    operation: 'create',
    attackVector: 'Identity Spoofing (uid mismatch)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      uid: 'userB',
      displayName: 'Attacker',
      photoUrl: '',
      cardStyle: 'liquid-glass',
      surfaceDepth: 'depth',
      autoTimeTheme: false,
      language: 'vi',
      activeWallpaperId: 'theme-bg-prism',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    targetPath: 'users/userA',
    operation: 'create',
    attackVector: 'Unverified Email Bypass',
    authContext: { uid: 'userA', emailVerified: false },
    payload: {
      uid: 'userA',
      displayName: 'Unverified User',
      photoUrl: '',
      cardStyle: 'liquid-glass',
      surfaceDepth: 'depth',
      autoTimeTheme: false,
      language: 'vi',
      activeWallpaperId: 'theme-bg-prism',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    targetPath: 'users/userA',
    operation: 'create',
    attackVector: 'Shadow / Ghost Field Injection (isAdmin)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      uid: 'userA',
      displayName: 'User A',
      photoUrl: '',
      cardStyle: 'liquid-glass',
      surfaceDepth: 'depth',
      autoTimeTheme: false,
      language: 'vi',
      activeWallpaperId: 'theme-bg-prism',
      isAdmin: true,
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    targetPath: 'users/userA',
    operation: 'create',
    attackVector: 'Client Timestamp Forgery',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      uid: 'userA',
      displayName: 'User A',
      photoUrl: '',
      cardStyle: 'liquid-glass',
      surfaceDepth: 'depth',
      autoTimeTheme: false,
      language: 'vi',
      activeWallpaperId: 'theme-bg-prism',
      createdAt: '2020-01-01T00:00:00.000Z',
      updatedAt: '2020-01-01T00:00:00.000Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    targetPath: 'users',
    operation: 'list',
    attackVector: 'User Directory Enumeration',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {},
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    targetPath: 'users/userA/wallpapers/wp-1',
    operation: 'create',
    attackVector: 'Orphaned Subcollection Write without Parent User Doc',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      name: 'Orphan Wallpaper',
      wallpaperType: 'image',
      value: 'https://example.com/bg.jpg',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    targetPath: `users/userA/wallpapers/${'a'.repeat(150)}`,
    operation: 'create',
    attackVector: 'Path Variable Poisoning (>128 char doc ID)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      name: 'ID Poison',
      wallpaperType: 'image',
      value: 'https://example.com/bg.jpg',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    targetPath: 'inquiries/inq-1',
    operation: 'create',
    attackVector: 'Initial State Shortcutting (status=archived on create)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      authorId: 'userA',
      senderName: 'Nguyen Van A',
      organization: 'Acme Corp',
      topic: 'cx_advisory',
      message: 'Attempting to shortcut status directly to archived.',
      tags: ['cx'],
      status: 'archived',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    targetPath: 'inquiries/inq-1',
    operation: 'get',
    attackVector: 'Cross-Tenant Inquiry Read',
    authContext: { uid: 'userB', emailVerified: true },
    payload: {},
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    targetPath: 'inquiries/inq-1',
    operation: 'update',
    attackVector: 'Terminal State Mutation (modifying archived inquiry)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      message: 'Editing an already archived inquiry.',
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    targetPath: 'inquiries/inq-1',
    operation: 'create',
    attackVector: 'Denial-of-Wallet Oversized Message (>1500 chars)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      authorId: 'userA',
      senderName: 'User A',
      organization: '',
      topic: 'other',
      message: 'x'.repeat(2000),
      tags: [],
      status: 'submitted',
      createdAt: SERVER_TIMESTAMP_SENTINEL,
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    targetPath: 'inquiries/inq-1',
    operation: 'update',
    attackVector: 'Value Poisoning & Unbounded Array (non-string elements / >5 tags)',
    authContext: { uid: 'userA', emailVerified: true },
    payload: {
      tags: [123, 456, 789, 1011, 1213, 1415],
      updatedAt: SERVER_TIMESTAMP_SENTINEL,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];

test('firestore.rules validates all tag elements 0..4, enforces 15 active themes, and guards wallpaper XSS', () => {
  const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
  assert.match(rulesText, /function isValidTagItem\(tag\)/);
  assert.match(rulesText, /function isSafeWallpaperValue\(wpType, value\)/);
  for (let idx = 0; idx < 5; idx += 1) {
    assert.ok(
      rulesText.includes(`isValidTagItem(tags[${idx}])`),
      `Expected firestore.rules to validate tags[${idx}]`
    );
  }
  assert.match(rulesText, /allow list:\s*if false;/);

  for (const styleId of ACTIVE_CARD_STYLES) {
    assert.ok(rulesText.includes(`'${styleId}'`), `Missing active theme '${styleId}' in firestore.rules`);
  }
  assert.equal(rulesText.includes("'frost-ice-neu'"), false);
  assert.equal(rulesText.includes("'rainbow-glass'"), false);

  assert.equal(isSafeWallpaperValue('image', 'https://cdn.example.com/bg.webp'), true);
  assert.equal(isSafeWallpaperValue('image', 'data:image/webp;base64,UklGRh4='), true);
  assert.equal(isSafeWallpaperValue('image', 'javascript:alert(1)'), false);
  assert.equal(isSafeWallpaperValue('image', 'data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeWallpaperValue('css', 'linear-gradient(135deg, #111, #333); expression(alert(1))'), false);

  // Verify local validator rejects bad elements at every index 0..4
  assert.equal(isValidTagList([]), true);
  assert.equal(isValidTagList(['cx', 'sop', 'kpi', 'ai', 'crm']), true);
  assert.equal(isValidTagList(['cx', 'sop', 'kpi', 'ai', 'crm', 'extra']), false);
  assert.equal(isValidTagList(['cx', 123]), false);
  assert.equal(isValidTagList(['cx', 'ok', '']), false);
  assert.equal(isValidTagList(['cx', 'ok', 'valid', { evil: true }]), false);
  assert.equal(isValidTagList(['cx', 'ok', 'valid', 'four', 'a'.repeat(33)]), false);
});

test('all Dirty Dozen adversarial payloads and extra update-gap payloads resolve to PERMISSION_DENIED', () => {
  for (const tc of DIRTY_DOZEN_PAYLOADS) {
    const decision = evaluateRuleDecision(tc, {
      parentUserExists: tc.id !== 6,
      docOwnerId: 'userA',
      docStatus: tc.id === 10 ? 'archived' : 'submitted',
    });
    assert.equal(decision, 'PERMISSION_DENIED', `Case #${tc.id} (${tc.attackVector}) must be denied`);
  }

  // Extra adversarial update & XSS cases
  assert.equal(
    evaluateRuleDecision(
      {
        id: 13,
        targetPath: 'users/userA/wallpapers/wp-xss',
        operation: 'create',
        attackVector: 'Wallpaper SVG/JS XSS Payload',
        authContext: { uid: 'userA', emailVerified: true },
        payload: {
          ownerId: 'userA',
          name: 'Evil WP',
          wallpaperType: 'image',
          value: 'javascript:alert(1)',
          createdAt: SERVER_TIMESTAMP_SENTINEL,
          updatedAt: SERVER_TIMESTAMP_SENTINEL,
        },
        expectedOutcome: 'PERMISSION_DENIED',
      },
      { parentUserExists: true }
    ),
    'PERMISSION_DENIED'
  );

  assert.equal(
    evaluateRuleDecision(
      {
        id: 14,
        targetPath: 'users/userA',
        operation: 'update',
        attackVector: 'Immutable uid tampering on update',
        authContext: { uid: 'userA', emailVerified: true },
        payload: {
          uid: 'userB',
          displayName: 'Tampered',
          updatedAt: SERVER_TIMESTAMP_SENTINEL,
        },
        expectedOutcome: 'PERMISSION_DENIED',
      },
      {
        existingDoc: {
          uid: 'userA',
          displayName: 'User A',
          photoUrl: '',
          cardStyle: 'liquid-glass',
          surfaceDepth: 'depth',
          autoTimeTheme: false,
          language: 'vi',
          activeWallpaperId: 'theme-bg-liquid-glass',
          createdAt: SERVER_TIMESTAMP_SENTINEL,
          updatedAt: SERVER_TIMESTAMP_SENTINEL,
        },
      }
    ),
    'PERMISSION_DENIED'
  );
});
