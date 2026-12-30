# After Hours verification

## Tested results

The baseline is the 52 files in the supplied GitHub archive at revision `958240c11fe068e6ed26140f2a644d331442827e`. All 52 matched the local baseline before applying the new changes. The collaboration repository may have moved forward.

- The Next.js production build and TypeScript check passed.
- All six Playwright cases in [room.spec.cjs](room.spec.cjs) passed in Chromium. These cover keyboard focus and Escape, unavailable WebGL, saved notes and timer controls, a custom task and simulated timer expiry, short and narrow screens, a blocked student asset, and live object actions with a missing chair.
- A separate touch walkthrough opened the calendar, laptop and open book, dragged to the trophy and book stack, returned to the desk and switched the lamp. The final build also opened Community from the pinned note. Dragging away from the calendar and back before release left the planner closed.
- The responsive shortcut and dialog checks included 320 × 256, 320 × 568, 390 × 844, 430 × 932, 568 × 320, 844 × 390, 768 × 1024, 1000 × 625 and 1440 × 900. The live room was captured at 390 × 844 and 1280 × 800.
- Axe checks using WCAG 2 A and AA, 2.1 AA and 2.2 AA tags reported no violations on the final live landing views at the two capture sizes. Additional checks on the fallback and sample panels also returned no violations during development. These are automated checks only.

## Model downloads

The figures below sum the eleven loaded GLB files before HTTP compression. The browser resource entries for the two new variants agree with the file sizes. The original archive also contains an unused curtain model, which is excluded throughout.

| Loaded set | GLB bytes | Reduction from original |
|---|---:|---:|
| Original | 4,955,924 | — |
| Desktop | 2,659,892 | 46.3% |
| Mobile | 2,277,664 | 54.0% |

The percentages apply to models alone. Other requests include application code, decoder files, external textures and a loading image. The ZIP retains original assets for collaborators. The app selects only one variant of each model on a visit.

The room batches floorboards, window blinds, shelf slats and clock marks. Glow and contact masks use 128 × 128 canvases. On lower settings, continuous animation targets 30 updates per second, with manual input able to request extra frames. The renderer can idle while paused, behind a panel or on a hidden tab.

## Before a public release

Chromium here used software WebGL. Shader compilation was slow on that renderer. No hardware frame-rate, battery, Core Web Vitals or percentage page-load improvement is claimed. The HTML tools are available while 3D initializes.

1. On an iPhone and a midrange Android phone, use a cold cache, switch orientations, pinch to zoom, tap the lamp and drag between camera views. Compare response with and without reduced motion.
2. On a hardware-accelerated laptop, check the entrance, hand motion, lamp transition and laptop close-up. Profile a full session and verify that the room idles while studying.
3. Test the labels, timer announcements and focus restoration with VoiceOver and TalkBack. Check 200% browser zoom and enlarged system text.
4. Before adding real accounts or group membership, define the privacy and moderation model. The prototype stores demo data in this browser profile and has no server-side user accounts.
