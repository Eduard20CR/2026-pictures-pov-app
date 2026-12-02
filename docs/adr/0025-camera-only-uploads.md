# 0025. Guests upload only photos taken with the camera

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Testers asked that guests upload only photos taken at the event, not older or unrelated content from their gallery. The browser offers no reliable way to prove a photo was just taken, and the presign endpoint can always be called directly.

## Options

| Option | Pro | Con |
|---|---|---|
| `capture="environment"` only, one photo per shot | XS; native camera | A hint: desktop browsers and some mobile ones still open a file dialog |
| `getUserMedia` in-app camera | Photo library unreachable in the UI | M; permission UI, quality and HEIC changes; still bypassable via the API |
| Check EXIF capture date against the event date | Rejects old photos server-side | M; EXIF is easy to strip or fake, many apps remove it |

## Decision

**`capture="environment"` only, one photo per shot**, because the other options cost more and can still be bypassed through the API. It is a UX rule, not a security guarantee; moderation (hiding photos) stays the real control against unrelated content.

## Consequences

- ✅ Guests see only "Tomar foto", which opens the camera on phones.
- ⚠️ Guests cannot upload photos taken earlier with their own camera app, which may be better quality or taken offline.
- ⚠️ No multi-select; on browsers that ignore `capture`, the guest picks one file at a time.
