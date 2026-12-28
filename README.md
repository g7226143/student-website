# After Hours

A frontend-only Next.js landing page. Run `npm ci` and `npm run dev`. For production use `npm run typecheck`, `npm run build` and `npm start`.

## Exploring

Drag to look around. On portrait screens drag left to see the trophy. Select the laptop to see fictional achievements, the lamp to change the time of day, or the books, trophy and planner to preview future sections. Press Tab for keyboard controls and Escape to leave a panel or skip the entrance. System reduced motion suppresses camera travel and character movement.

## Artwork and rendering

See [sources and licenses](ASSETS.md). The rigged student and furniture load in app/Assets.tsx. app/Student.tsx poses the skeleton, and app/Objects.tsx places interactive props. The fitted desk and shelving are custom geometry with scanned wood maps. The city is an exterior panorama, with the rest of the scene rendered in 3D.

The lighting uses an environment probe, a window key light, a lamp spot and local fill. Ambient occlusion uses embedded material maps where supplied and soft contact masks. Bloom is approximated with an additive lamp glow. Shadow maps and resolution adapt to the device.

## Browser checks

Start the production server with `npm start -- --hostname 127.0.0.1 --port 3100`. With Chrome installed, run `npx playwright test room.spec.cjs --workers=1`. The test captures screenshots in the workspace. Set ROOM_URL to use another local port.

## Studio layout

The camera moves from the doorway to an over-the-shoulder position. Drag left on a narrow screen to bring the trophy and shelves into reach. The laptop, lamp, book stacks, open book, shelf boards, trophy and planner use mesh hit testing. All achievements are fictional and local.

Window.tsx places the recessed side window and renders the exterior panorama, glass, slats and a translucent approximation of the shafts. Plaster.tsx projects the blind pattern onto the plaster using wall coordinates. These lighting cues share the day transition with the spot and directional lights. They do not simulate volumetric scattering. Headphones.tsx attaches to the character rig. Volumes.tsx generates the titles on the foreground books. The original curtain asset is retained in public for reuse but no longer loaded by this layout.
