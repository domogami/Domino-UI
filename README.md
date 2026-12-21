<p align="center">
  <img src="docs/images/domino-ui-logo.png" width="390" alt="Domino UI" />
</p>

<p align="center">
  <strong>My bullet journal in React.</strong><br />
  The components I built for my website and my digital garden.
</p>

<p align="center">
  <a href="docs/ADOPTION.md">Start building</a> ·
  <a href="docs/AGENT-PROMPT.md">Agent handoff</a> ·
  <a href="DESIGN.md">Design language</a> ·
  <a href="docs/COMPONENTS.md">Components</a>
</p>

<p align="center">
  <a href="https://github.com/domogami/Domino-UI/actions/workflows/ci.yml"><img src="https://github.com/domogami/Domino-UI/actions/workflows/ci.yml/badge.svg" alt="Build and tests" /></a>
  <img src="https://img.shields.io/badge/React-18%2B-0e7c79?style=flat-square" alt="React 18 and later" />
  <img src="https://img.shields.io/badge/TypeScript-typed-252b2e?style=flat-square" alt="Typed with TypeScript" />
  <img src="https://img.shields.io/badge/themes-light%20%C2%B7%20hybrid%20%C2%B7%20dark-0e7c79?style=flat-square" alt="Light, hybrid, and dark themes" />
</p>

![Domino UI: paper surfaces, fine ink, handwritten notes, and original notebook artwork](docs/images/domino-ui-cover.png)

Hey, I’m Dom! I wanted [my website](https://dominicklee.net/) and [my digital garden](https://domogami.github.io/) to look like my bullet journal. I really liked the way tasks get crossed off in my garden, so I turned that [checkbox](https://ui.dominicklee.net/#component/task-checkbox) into a React component I could use in other projects.

[Browse the components](https://ui.dominicklee.net/#components) for live examples, props, and code. If you’re using Quartz or Obsidian, you can use the same colors, fonts, and spacing through the CSS adapters.

**Hybrid comes first:** charcoal navigation around warm paper, with teal `#0e7c79` accents. Light and Dark share the same structure, typography, and interaction rules.

## A few good pieces

| Layer                  | What is included                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Useful controls**    | Buttons, inputs, selects, checkboxes, switches, sliders, menus, tabs, dialogs, drawers, and feedback states                |
| **Paper layers**       | Anchored popovers, single-sheet notification cards, unfolding modal decisions, edge drawers, and actionable status notes   |
| **Notebook patterns**  | Paper cards, sticky notes, callouts, wrapping triple ribbons, bookmark drawings, annotations, and swipeable photo stacks   |
| **Original identity**  | The **Dom Lee.** name animation, crane, plant, sketch arrows, six notebook scenes, and handwritten loading marks           |
| **Deliberate motion**  | Morphing hamburger/X, spring switches, the garden's drawn check and text strike, and per-drawing click/tap/keyboard replay |
| **Shared foundations** | Three themes, five typography roles, a 32px dot grid, spacing and motion tokens, and generated platform adapters           |
| **Touch feedback**     | App-wide notebook feedback, shared saved preference, Safari native-switch enhancement, and documented device limits        |

Motion always has a finished resting state. Quiet and reduced-motion modes keep the interface readable and still. The shared centered SVG `Chevron` replaces font-dependent carets across disclosure controls.

## Bring it into a React project

Use **Node 24** to build from Git. React and React DOM **18+** are peers. The package is distributed from this GitHub repository; it is not published to the npm registry.

```sh
# In your application; main is convenient for an initial evaluation.
npm install git+https://github.com/domogami/Domino-UI.git#main
```

For a maintained application, replace `main` with a reviewed **full commit SHA** and keep the dependency lockfile. Git installation builds the ESM library, declarations, fonts, and native adapters through `prepare`.

Load the component and font styles once in your application's supported entry:

```tsx
import { useState } from "react";
import {
  Button,
  Card,
  NotebookSketch,
  TaskCheckbox,
  ThemeProvider,
  ThemeToggle,
} from "@domlee/ui";
import "@domlee/ui/styles.css";
import "@domlee/ui/fonts.css";
import "./notebook.css";

export default function App() {
  const [ideas, setIdeas] = useState(0);

  return (
    <ThemeProvider defaultTheme="hybrid">
      <div className="notebook">
        <header className="notebook-header">
          <strong>A few good pieces</strong>
          <ThemeToggle />
        </header>
        <main>
          <Card title="Make room for a small idea">
            <NotebookSketch
              variant="garden"
              replayOnClick
              label="An idea taking root in notebook pages"
            />
            <TaskCheckbox label="Check the seedlings" />
            <Button onClick={() => setIdeas((value) => value + 1)}>
              Plant an idea
            </Button>
            <p role="status">{ideas} ideas planted.</p>
          </Card>
        </main>
      </div>
    </ThemeProvider>
  );
}
```

```css
/* Layout belongs to the consuming application. */
.notebook {
  min-height: 100svh;
  background: var(--dm-paper);
  color: var(--dm-ink);
  font-family: var(--dm-font-body);
  line-height: 1.7;
}
.notebook-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--dm-space-4);
  padding: var(--dm-space-6);
  background: var(--dm-sidebar);
  color: var(--dm-sidebar-ink);
}
.notebook main {
  max-width: 44rem;
  margin-inline: auto;
  padding: var(--dm-space-6);
}
```

Compatible CSS bundlers resolve and self-host the supplied fonts. For a static pipeline or native destination, copy the font and sketch assets, with their notices, using the installed helper:

```sh
npx --no-install domino-ui-assets ./public
```

The helper preserves identical files and refuses to replace different existing files unless you explicitly use `--force`. See the [adoption guide](docs/ADOPTION.md) for pinned installs, local tarballs, SSR/client boundaries, nested asset paths, and the complete starter.

## Components in the notebook

<table>
  <tr>
    <td width="50%"><img src="docs/images/quartz-task-checkbox.png" alt="Garden task checkbox component with drawn checks and handwritten notes" /></td>
    <td width="50%"><img src="docs/images/banner-fit.png" alt="Folded notebook banner expanding around its handwritten label" /></td>
  </tr>
  <tr>
    <td><strong>My summer bucket list.</strong><br />The check draws first, then the ink crosses out the task, even when the text wraps.</td>
    <td><strong>Folded banners.</strong><br />Original folded ribbon geometry with a face that grows around its text.</td>
  </tr>
</table>

```tsx
import {
  BrandBanner,
  BookmarkDrawing,
  TripleBanner,
  HandwrittenNote,
  HeroName,
  Skeleton,
  TaskCheckbox,
} from "@domlee/ui";

export function NotebookPieces() {
  return (
    <>
      <BrandBanner folded>Paper, patience & curiosity</BrandBanner>
      <TripleBanner
        lines={[
          "A few good pieces",
          "room for a longer thought",
          "kept together",
        ]}
        animate
        replayOnClick
      />
      <BookmarkDrawing
        variant="notched"
        replayOnClick
        label="A place kept for later"
      />
      <HandwrittenNote>try crossing one off</HandwrittenNote>
      <HeroName replayKey={0} />
      <TaskCheckbox label="Plan the next sketch" />
      <div aria-busy="true" aria-label="Loading a journal entry">
        <Skeleton width="70%" height={20} />
      </div>
      <p role="status">Loading a journal entry…</p>
    </>
  );
}
```

`Checkbox` shares the garden task control’s organic box and drawn check, while `TaskCheckbox` also crosses out completed copy. `RadioGroup` adds a spreading ink fill, a soft press and an optional `quiet` mode. Icon buttons use centered, square 36/44/50px targets.

`NavTrail` brings the notebook’s fluid sidebar highlight to other projects, with interrupted-motion support and small animated SVG gestures. [Try navigation](https://ui.dominicklee.net/#component/nav-trail) · [Integration guide](docs/NAVIGATION.md).

`PolaroidStack` now accepts any number of photos, with touch/pen flicking, a source-derived slide-and-tuck, arrows, keyboard navigation, and quiet/reduced motion. [Add photos and reuse the stack](docs/POLAROID-STACK.md).

`PhotoSkeleton` reserves a photograph’s space with an original ink frame, sun, and hills. It draws gently, holds for most of its cycle, and uses the surrounding paper and theme tokens. It is decorative and noninteractive; the loading operation supplies its own status. Use it only for a real pending image, then replace it with that image or an error state.

```tsx
import { PhotoSkeleton } from "@domlee/ui";

<div aria-busy="true" aria-label="Loading a photograph">
  <PhotoSkeleton aspectRatio={4 / 3} />
</div>
<span role="status">Loading a photograph…</span>
```

The default ratio is `4 / 3`; `width` and `height` accept CSS values. Both can be `"100%"` when the caller already reserves the photo area. `quiet` and the device’s Reduce Motion setting show finished, static ink. The SVG geometry is stable during server rendering and hydration. [Photo skeleton examples](https://ui.dominicklee.net/#component/photo-skeleton).

`VideoSkeleton` reserves a pending clip or video poster with an original film frame and hand-drawn play cue. It shares the photo placeholder’s quiet, reduced-motion, theme and decorative/inert behavior; its default ratio is `16 / 9`. Use the real clip’s ratio when known, or fill an existing player with `width="100%" height="100%"`. The play cue is not interactive and its ink animation does not claim measured progress.

```tsx
import { VideoSkeleton } from "@domlee/ui";

<div aria-busy="true" aria-label="Loading a video">
  <VideoSkeleton aspectRatio={16 / 9} />
</div>
<span role="status">Loading a video…</span>
```

Keep an already loaded poster visible while buffering; replace this placeholder with the actual media or an actionable error. [Video skeleton examples](https://ui.dominicklee.net/#component/video-skeleton).

`Waveform` adds a fine ink trace to a player or recording interface. Pass the player's confirmed playback state to `playing`; its accent moves only while playing. The complete drawing stays visible when paused. The default is an original decorative sketch, not measured audio.

```tsx
import { Waveform } from "@domlee/ui";
import "@domlee/ui/styles.css";

<Waveform playing={playerState === "playing"} />

// Optional amplitudes supplied by your application:
<Waveform
  samples={[0.1, 0.6, 0.3, 0.9, 0.2]}
  decorative={false}
  label="Recording amplitude envelope"
  quiet
/>
```

`samples` accepts normalized amplitudes: values clamp to `0–1`, non-finite values become zero, and large arrays are sampled deterministically to at most 128 points. The component never fetches, records, or analyzes audio. Keep the default decorative for illustrations; meaningful data requires `decorative={false}` and a clear `label`. `quiet`, Reduce Motion, and print show static ink. Width defaults to `100%`, height to `32px`; CSS classes, `style`, `width` and `height` can size the mark. Theme overrides are `--dm-waveform-ink`, `--dm-waveform-accent` and `--dm-waveform-duration`. [Waveform examples](https://ui.dominicklee.net/#component/waveform).

`Timeline` draws a fine ink line through each milestone, then letters in the next node and its content. It plays once as it enters view, supports explicit replay, and keeps the story readable throughout. [Animate a timeline](docs/TIMELINE.md).

Ruled `Paper` gives text a steady rhythm with rules between rows or just beneath the ink. Larger lettering and mixed content get clear space, including through wrapping and font changes. [Text and writing rules](docs/PAPER-RHYTHM.md).

Every catalog entry documents its real API, origin, meaningful states, and composition guidance. [Browse the component inventory](docs/COMPONENTS.md) or run the notebook below to use the live examples.

[Open the component notebook](https://ui.dominicklee.net/) · [Paper layers](https://ui.dominicklee.net/#layers) · [Motion & page flow](https://ui.dominicklee.net/#motion)

## Notifications, popovers, and dialogs

Popovers stay beside their trigger. Important decisions open on a clear modal surface. Notification cards collect source, message, and action on one piece of paper, with a readable queue badge, a thin accent seam, and one subtle ink edge. Dialogs arrive softly from the right as one connected note, with a shared 160ms fade during the 360ms unfolding motion. The header stays flat and moves with the paper. Closing slides the note right and coordinates its fold, tuck, and shared fade over 240ms. `motion="settle"` provides a quiet alternative; drawers and the command palette keep their 240ms/160ms settle motion. Dialogs and toasts also support short context labels and distinct actions.

The **Paper layers** notebook route (`/#layers`) brings them together in all three themes. The interaction study draws on [Pebble's design guidance](https://developer.repebble.com/guides/design-and-interaction/core-experience/): glanceable hierarchy, a few meaningful colors, visible actions, and purposeful motion. The paper surfaces, folding motion, teal accents, and handwriting remain Domino's own treatment. [Layer APIs, examples, accessibility, and provenance](docs/LAYERS.md).

## A sketchbook with room to grow

![Notebook, paper plane, and growing idea: original Domino UI SVG scenes](docs/images/sketchbook-originals.png)
![Camera, mechanical keyboard, and compass: three more original scenes](docs/images/sketchbook-more.png)

`NotebookSketch` offers **notebook, flight, garden, camera, keyboard, and compass**. Fine rounded strokes, loose curves, sparse color, and Caveat captions keep the drawings in the same notebook. Click, tap, Enter, or Space replays just that drawing while its button keeps focus.

`RibbonBanner` (also exported as `TripleBanner`) is a standalone Notebook component: three faces share the longest label’s width, wrap naturally, then draw their outlines, fill their paper, and reveal handwritten text. Choose a semantic tone or customize paper, folds, text, and outline with `colors`. [Try the ribbon and its color controls](https://ui.dominicklee.net/#component/triple-banner) · [Reuse the component](docs/RIBBON-BANNER.md). `BookmarkDrawing` offers notched and pointed hanging bookmarks.

`HairlineSketch` adds three actual [Hairline](https://github.com/lucasmarkes/hairline) figures—**riffle, branches, and loupe**—in the shared palette. Replay draws an ink sweep; the guided pointer tour is a separate opt-in. Both treatments honor quiet and reduced motion.

Eighteen completed SVGs cover all six original scenes in Light, Hybrid, and Dark, with embedded caption fonts and OFL notices. [Sketch APIs and reusable assets](docs/SKETCHES.md).

## Nightfold wallpapers

[Open the wallpaper gallery](https://ui.dominicklee.net/#wallpapers) to fold and unfold thirteen iPhone Duo scenes. Each scene uses the six folds of Domino’s crane. Download [the collection](https://ui.dominicklee.net/wallpapers/nightfold.zip) or choose an individual PNG or editable SVG.

The gallery lives in `src/catalog/Wallpapers.tsx`. The 5459 × 3840 open PNG and its rightmost 2639 × 3840 cover crop share a basename with the source in `public/wallpapers/`. Keep the subject inside that crop and the reveal left of the hinge. After changing the artwork, rebuild the ZIP from that directory with `zip -qX9 -FS nightfold.zip *.png *.svg`. Gallery assets stay on the site and out of the component package.

## One system, native destinations

| Destination            | Integration                                                     | Current boundary                                                  |
| ---------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------- |
| **React applications** | Typed components, CSS, fonts, tokens, and theme controls        | Packed/Git consumer installation and production builds are tested |
| **Personal website**   | React components or the portfolio CSS bridge                    | Destination adoption is planned                                   |
| **Quartz garden**      | Generated native CSS, fonts, and existing three-mode controller | Adapter is prepared; real destination acceptance remains          |
| **Obsidian**           | A switchable CSS snippet over the installed theme               | Overlay is prepared; base theme and private vault stay native     |

Shared values live in **`tokens/system.json`**. Change the canonical source, run `npm run build:system`, and adopt a reviewed revision in each consumer. Component behavior lives in `src/lib/`; platform translations live in `src/adapters/`. Applications keep their routing, content, layout, and product behavior.

[Shared architecture](docs/SHARED-SYSTEM.md) · [Quartz](docs/QUARTZ.md) · [Obsidian](docs/OBSIDIAN.md) · [Agent adoption prompt](docs/AGENT-PROMPT.md)

## Run the living notebook

```sh
git clone https://github.com/domogami/Domino-UI.git
cd Domino-UI
npm ci
npm run dev
```

Open the printed local URL, normally **http://127.0.0.1:5173/**. Use **⌘K / Ctrl+K** to find components. The guide includes color themes, typography specimens, spacing and surfaces, writing rules, paper layers (`/#layers`), haptics, shared platform previews, and replayable motion.

```sh
npm run check             # Generated token consistency + TypeScript
npm run test:system       # Theme, adapter, font, and manifest contracts
npm run test:package      # Installed consumer: types, SSR, fonts, assets, Vite
npm test                  # Component interactions and responsive behavior
npm run test:production   # Built site in mobile Chrome and WebKit
npm run build             # Static notebook → dist/
npm run build:lib         # Reusable ESM, CSS, declarations, fonts → lib/
npm run export:sketches   # Regenerate the 18 static SVG companions
```

Install browser runtimes with `npx playwright install chromium webkit` when needed. The development and production suites keep separate artifacts. Netlify publishes `main` to [ui.dominicklee.net](https://ui.dominicklee.net/) as a separate project. [Deployment, verification, and rollback](docs/DEPLOYMENT.md).

## Design notes and provenance

- [Design language](DESIGN.md): exact colors, typography, journal meanings, paper shapes, identity, and motion.
- [Accessibility](docs/ACCESSIBILITY.md): labels, keyboard behavior, focus, reduced motion, and composition responsibilities.
- [Paper layers](docs/LAYERS.md): Pebble-inspired hierarchy, notification cards, popovers, dialogs, drawers, and status feedback.
- [Page flow](docs/ROUTING.md): content-only View Transitions, progressive routing, interruption, history, focus, and reduced motion.
- [Touch & haptics](docs/HAPTICS.md): opt-in feedback, trusted gestures, Safari native switches, and physical-device acceptance.
- [Assets & attribution](docs/ASSETS.md): original artwork, public sample photos, font OFL notices, and Hairline's MIT license.

This is Dom Lee's personal design system, with no blanket open-source license granted for the original code and brand artwork. Third-party assets retain their included licenses. The package stays `private` to prevent accidental npm-registry publication; GitHub installation is supported.

Read more in [my digital garden](https://domogami.github.io/).
