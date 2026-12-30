# After Hours Community

Run `npm run dev` and open `/community` on the local server. You can also click Community in the room dock or on the pinned note. Both use the same action in `app/page.tsx`. Visiting the feed directly skips the room renderer. The brand and Study room links take you back to `/`.

## Files added in app/community

| File | Responsibility |
| --- | --- |
| layout.tsx | Sets the browser title and route metadata. |
| page.tsx | Connects search, the theme switch, feed and dialogs. Reuses the room's study state and restores focus after a tool closes. |
| Navigation.tsx | Uses the existing dock items for the desktop rail and phone navigation. Opens Planner, Study and Growth in place. |
| Sidebar.tsx | Ranks subjects by sample likes and offers topic searches and guidelines. On smaller screens these move into Community options. |
| Feed.tsx | Displays filters, the post list, empty results, details and comment form. |
| PostCard.tsx | Renders a post, its reactions, the physics diagram and sample attachment preview where applicable. |
| Composer.tsx | Validates a new text post and passes it to the feed. |
| Sheet.tsx | Handles dialog focus, Escape and the opening animation for details, creation and mobile options. |
| data.ts | Defines the post, draft and activity types and fictional sample content. |
| useFeed.ts | Combines new and sample posts, orders them by creation time, filters them and records reactions and comments. |
| community.module.css | Scopes the layout, theme colors, responsive rules and reduced-motion styles to Community. |

## Integration and tests

- `app/page.tsx` routes the room's Community action to the feed.
- `app/Icon.tsx` extends the existing icon set.
- `app/Panels.tsx` labels the return destination and exposes the earlier group preview as Study circles when opened from Community.
- `community.spec.cjs` adds browser tests for the feed, navigation, layout, keyboard interaction, motion settings and asset requests.
- `room.spec.cjs` updates the existing room checks for the new Community destination and access to study circles.

## How the demo works

Creating a post clears filters so you can see it first. Likes, saves and replies are tracked by post ID. The feed uses sessionStorage under `after-hours:community:v1` so changes survive reloads and trips to the room within the same tab. Closing the tab normally clears them. If storage is blocked, changes last only while the page stays open. The theme uses the room's existing `after-hours:day` preference.

For a future Django connection, start in `useFeed.ts`. Convert returned dates to milliseconds for `createdAt` and map server IDs to stable strings. Replace sample loading and local updates with API calls there. The cards and forms can keep using the types in `data.ts`.

Everything in this feed is local. The PDF preview is example text. Messages and a separate Doubts destination are reserved for later. Doubts already works as a feed category.
