# After Hours

A responsive study room built with Next.js, React Three Fiber and Three.js. This is a frontend prototype of the student site from the supplied archive at revision `958240c11fe068e6ed26140f2a644d331442827e`. The original room, rigged student, desk, props and custom lighting are part of the experience.

## Run locally

Use Node.js 24 and npm. Install the locked dependencies, then start the development server.

```sh
npm ci
npm run dev
```

Open [the study room](http://localhost:3000/). For a production run, stop the development server and use the following commands.

```sh
npm run typecheck
npm run build
npm start
```

There are no environment variables, accounts, API keys, external rendering services or third-party CDNs required at runtime. Serve the application at the origin root so the local models and decoder load correctly.

## Try it

1. Choose **Try a sample plan** or **Planner**. Start a sample task or add a subject and choose 5, 15, 25 or 45 minutes.
2. Write a note, close the panel, then return through **Study**. A running timer resumes against its original deadline, including after a reload. Pause holds the remaining time.
3. Choose **Preview completion** to see a sample session in Growth. Only elapsed sessions contribute focus minutes. Each completion also checks off its task.
4. Open **Community** and join a sample group. The group list, example activities and badges are fictional. Joining changes local state only.

Your tasks, notes, timer, weekly history and demo group selections stay in this browser profile for this origin. There is no sign-in, live messaging, server sync or shared progress. On a shared computer, clear site data when you finish. If the browser blocks persistent storage, the study tools still work until reload.

## Explore the room

| Action | In the room | Without moving the camera |
|---|---|---|
| Planner | Wall calendar | Planner |
| Timer, notes and resources | Open book, stacks or shelves | Study |
| This week's progress | Trophy | Growth |
| Sample achievements | Laptop close-up | Growth or Room settings |
| Study circles | Pinned group note | Community |
| Lighting | Lamp | Daylight or Night mode |
| Change the view | Drag freely | Desk and Shelf on compact layouts, or Room settings |

Tap the moon wordmark to reset the view. The tag button reveals object labels. Switching camera views and dismissing dialogs keeps the room mounted. The first entrance is short. With motion on, **Room settings → Replay room entrance** restores the longer camera move. Escape skips camera travel or closes a panel.

Use Tab, Shift+Tab and Enter for the controls. Reduced motion starts without an entrance or continuous animation. Pausing preserves manual room control. Software renderers can start paused as well. Play enables motion. The live scene stays optional on data-saving connections. **Room settings → Use still background** disables the renderer and remembers the choice for subsequent visits.

## Implementation

- `app/page.tsx`, `app/items.ts` and `app/style.css` coordinate the poster, responsive controls, object routes, dialog focus and failure handling.
- `app/Panels.tsx` and `app/study.ts` implement the working local demo. Weeks start on Monday in the device's local time.
- `app/Room.tsx`, `app/Camera.tsx` and `app/Objects.tsx` handle rendering, gesture cancellation, transitions, projected labels and object selection. The mobile camera moves within the same scene.
- `app/Assets.tsx` selects one model tier at startup. Small screens and coarse pointers request lighter models. Wide screens keep the rounder lamp and a more detailed plant. A missing chair gets a simpler replacement. Missing essential models, lost WebGL or unavailable WebGL leave the HTML tools and background available.
- `app/Forms.tsx` batches repeated geometry. `app/Lighting.tsx`, `app/Plaster.tsx`, `app/Window.tsx`, `app/art.ts` and `app/paper.ts` handle light, wall grain, the calendar, screen illustration and ink on the book. Calendar markings are decorative. The laptop clock is part of the illustration.
- The original high-detail models are retained alongside the lighter variants for comparison. See [asset sources and licenses](ASSETS.md).

## Testing

With the production server running in another terminal, run the Chromium suite.

```sh
npx playwright install chromium
npx playwright test room.spec.cjs --workers=1
```

The suite uses a system Chromium at `/usr/bin/chromium` when available. Set `CHROMIUM_PATH` for another executable or `ROOM_URL` for another local server. The WebGL case can take several minutes with software graphics. See [verification notes](VERIFICATION.md) for results and remaining hardware checks.
