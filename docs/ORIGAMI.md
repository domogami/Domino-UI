# Origami

Open `#component/origami` in the component notebook. Each model starts folded. **Unfold** reveals its crease pattern. **Fold** reverses the motion, including partway through playback. Drag sideways to turn either piece, tap its left or right half, or use the arrow keys. The download beside each caption saves that exact pose as a transparent 1024 × 1024 PNG without the notebook background or CSS shadow.

## In the margin

```tsx
import "@domlee/ui/styles.css";
import { Origami, OrigamiSprig } from "@domlee/ui";

export function Marginalia() {
  return (
    <>
      <Origami model="rose" size={48} />
      <Origami model="leaf" turn={24} size={32} />
      <Origami model="crane" size={64} />
      <OrigamiSprig size={84} label="Two paper roses tied with a ribbon" />
    </>
  );
}
```

The sprig pairs two folded blooms and two small leaves with hand-drawn stems. Leave a decoration unlabelled beside equivalent text. Supply a label when the drawing adds meaning. Keep the original six-facet `Crane` for the brand mark.

## A reversible fold

```tsx
import { Button, Origami, Slider, useOrigamiFold } from "@domlee/ui";

export function Bloom({ quiet = false }) {
  const fold = useOrigamiFold({ duration: 3200, quiet });
  return (
    <>
      <Origami model="rose" progress={fold.progress} size={280} interactive />
      <Button onClick={fold.toggle}>{fold.next ? "Fold" : "Unfold"}</Button>
      <Slider label="Fold progress" min={0} max={100}
        value={Math.round(fold.progress * 100)}
        onChange={e => fold.seek(e.target.valueAsNumber / 100)} />
    </>
  );
}
```

One progress value drives any number of pieces. Zero gives a flat sheet and one gives the finished pose. Seeking stops playback. The duration covers a complete trip in milliseconds. Quiet mode and system reduced motion make the toggle immediate. A parent supplying its own animation should honor the same preferences.

For controlled rotation, provide `turn={degrees}` and `onTurn={setDegrees}` together. With just `turn`, dragging adds an offset to the supplied angle. With just `onTurn`, the callback reports each turn. Keep the art outside other interactive controls when `interactive` is enabled.

## Scroll a chapter into bloom

```tsx
import { useRef } from "react";
import { Origami, useOrigamiScroll } from "@domlee/ui";

export function Chapter({ quiet = false }) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useOrigamiScroll(track, { quiet });
  return (
    <div ref={track} className="chapter" data-quiet={quiet}>
      <div className="chapter-art">
        <Origami model="crane" progress={progress} size={320} interactive />
      </div>
    </div>
  );
}
```

```css
@media (prefers-reduced-motion: no-preference) {
  .chapter[data-quiet="false"] { height: 200svh; }
  .chapter[data-quiet="false"] > .chapter-art {
    position: sticky;
    top: 0;
    min-height: 100svh;
    display: grid;
    place-items: center;
  }
}
```

Use a document-scrolling section with a sticky first child. The hook reads its top inset and the available travel. Leave room for the last fold by giving the child at least the viewport height minus that inset. Avoid a scrolling or clipped ancestor. Both `quiet: true` and `enabled: false` release the listeners and return one. Collapse the extra travel in CSS when disabling the effect.

## The drawing

The crane turns its wings about the body and bends the beak relative to the neck. The rose gathers four nested square pleats into a spiral before the edges turn outward. Each model shares vertices between neighboring facets. This is an illustrated fold sequence. Some faces stretch or pass through one another, so the visible creases are unsuitable as physical folding instructions.

A small software renderer projects the moving triangles onto a square canvas, tests depth per pixel, shades the faces, then inks visible edges and pencil marks. It keeps the grain stable and spends extra resolution on settled poses. It runs only on changes. For your own square canvas, use `drawOrigami(context, { model: "rose", progress: 0.85, turn: 20 })`. For a page without JavaScript, use a saved PNG.

To add a model, follow `src/lib/origami/leaf.ts`. Return a `Paper` for each point on the timeline, using shared vertices for the faces and strokes. Register it in `src/lib/origami.tsx`. Check the silhouette at small sizes, halfway through the fold and through a full turn.
