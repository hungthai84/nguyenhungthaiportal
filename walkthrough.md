# Security Summary

**Reviewed Files**: 14 (`firestore.rules`, `firestore.rules.test.ts`, `firebase-blueprint.json`, `firebase-applet-config.json`, `src/firebase.ts`, `src/context/FirebaseContext.tsx`, `security_spec.md`, `server.ts`, `src/server/security.ts`, `.env.example`, `netlify.toml`, `vite.config.ts`, `tsconfig.json`, `eslint.config.mjs`)
**Issues Resolved**: 8

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Rate-Limit IP Spoofing | `src/server/security.ts` | 67 | `extractClientIp` trusted the leftmost `X-Forwarded-For` header supplied by clients, bypassing AI/media rate limits. | High | Fixed | Removed manual `X-Forwarded-For` parsing and switched to Express `trust proxy`-verified `req.ip` / socket address. |
| Missing Cross-Origin Guard & Headers | `server.ts` | 305 | Expensive Gemini POST routes (`/api/tts`, `/api/assistant/*`, `/api/translate-batch`) accepted cross-origin requests and exposed `X-Powered-By`. | High | Fixed | Disabled `x-powered-by`, added global security response headers, and enforced `isAllowedRequestOrigin` on all AI POST routes. |
| Same-Origin SVG Script Execution | `server.ts` | 368 | `/api/media/webp` cached and returned unrasterized `image/svg+xml` payloads directly on the app origin. | Medium | Fixed | Removed raw SVG passthrough so remote SVGs are rasterized safely to WebP via `sharp`. |
| Unvalidated Drive Redirects & Unbounded HTML Read | `server.ts` | 424, 521 | `/api/media/drive-video` used `redirect: 'follow'` without hop validation and `/api/media/photos-video` read HTML without a size limit. | Medium | Fixed | Switched Drive streaming to `fetchWithSafeValidatedRedirects` with host allowlist and bounded Photos HTML reads to 2 MB. |
| Raw Error Detail Exposure | `server.ts` | 705 | `/api/tts` catch block returned raw caught exception text in its JSON `error` field. | Medium | Fixed | Sanitized client response to a generic fallback message while keeping bounded server logging. |
| Custom Wallpaper Value & Theme Drift | `firestore.rules`, `firebase-blueprint.json` | 43, 125 | `isValidCustomWallpaper` accepted arbitrary strings without URL/script filtering, and `isValidCardStyle` retained 17 deleted theme IDs. | Medium | Fixed | Added `isSafeWallpaperValue` blocking `javascript:`, `data:image/svg+xml`, `<script`, and `expression(`; aligned `cardStyle` to the 15 canonical themes. |
| Anonymous Auth Dead-End & Non-Atomic Migration | `src/context/FirebaseContext.tsx` | 306, 460 | `auth/unauthorized-domain` fell back to anonymous auth whose writes always fail `email_verified` rules; invalid doc migration deleted `/users/{uid}` first. | Medium | Fixed | Removed anonymous fallback, added `emailVerified` write guards, validated loaded wallpaper values, and switched migration to atomic `setDoc`. |
| Production Console Email Exposure | `src/firebase.ts` | 46 | `handleFirestoreError` included user and provider email strings in production error JSON. | Low | Fixed | Redacted email fields from `handleFirestoreError` output in production builds while preserving debugging context in development. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` stays strictly server-side in `process.env` without any `VITE_` client prefix. |
| Outbound Media Proxies | `src/server/security.ts`, `server.ts` | HTTPS-only enforcement, DNS/IP private-range blocking across redirects, and host allowlists protect against internal network requests. |
| Firestore Rules & Schema Validation | `firestore.rules` | Default-deny baseline, verified-email write gate, strict `hasAll`/`hasOnly`, server timestamps, terminal `archived` lock, and full 5-tag element checks remain enforced. |

## PoC Verification

### Rate-Limit IP Spoofing Bypass
#### Summary
| Field | Value |
|---|---|
| Issue Type | Rate-Limit Bypass via Spoofed Header |
| Impact | High |
| Affected File | `src/server/security.ts:67` |
| Test Scenario | Request arriving from `198.51.100.10` with forged `X-Forwarded-For: 203.0.113.99` header |

#### How It Was Fixed
Updated `extractClientIp` to read `req.ip` resolved by Express `trust proxy: 1` instead of trusting client-supplied leftmost `X-Forwarded-For` entries.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request enters Express with `trust proxy: 1` and spoofed `X-Forwarded-For` header | Proxy layer computes `req.ip` (`198.51.100.10`) |
| 2 | Rate limiter invokes `extractClientIp(req)` at `src/server/security.ts:67` | Returns `req.ip` (`198.51.100.10`), ignoring forged header |
| 3 | Repeated requests hit the same IP bucket and receive `429` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Spoofing `X-Forwarded-For` no longer allocates a fresh rate-limit bucket per request.

### Custom Wallpaper Script/Scheme Injection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Stored URL / Script Payload Injection |
| Impact | Medium |
| Affected File | `firestore.rules:125`, `src/firebase.ts:119` |
| Test Scenario | Creating `/users/userA/wallpapers/wp-xss` with `{ wallpaperType: 'image', value: 'javascript:alert(1)' }` |

#### How It Was Fixed
Added `isSafeWallpaperValue` in both `firestore.rules` and `src/firebase.ts` / `FirebaseContext.tsx`, restricting `image`/`video` values to `https://` (or raster `data:image/*;base64,...` for images) and blocking script/CSS-expression patterns.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Client or direct API submits `value: 'javascript:alert(1)'` | Reaches `saveCloudWallpaper` and Firestore rule |
| 2 | `isSafeWallpaperValue` validates scheme and forbidden tokens | Rejects `javascript:` at `src/firebase.ts:126` and `firestore.rules:125` |
| 3 | Malicious write is blocked client-side and denied by rules | **Handled Safely** |

#### Conclusion
**Fix Verified** - Untrusted script or SVG payloads can no longer be saved or hydrated as custom wallpapers.
