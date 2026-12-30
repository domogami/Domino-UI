# Origami

Open `#component/origami` in the component notebook. Each model starts folded. **Unfold** reveals its crease pattern. **Fold** reverses the motion, including partway through playback. Drag sideways to turn either piece, tap its left or right half, or use the arrow keys. The download beside each caption saves that exact pose as a transparent 1024 × 1024 PNG without the notebook background or CSS shadow.

## Paper crane

The [crane close-up](https://ui.dominicklee.net/?origami=crane#component/origami) opens on the finished bird. Scrub back to the square sheet or tap **Unfold**. **Sketch** pairs loose charcoal lines with teal pencil, an ochre beak and small flowers printed on the wings. **Paper** uses muted teal, soft shading and light along the creases. **Ink** uses the same geometry with outlined edges and pencil hatching. Switching finishes keeps the current pose and changes the PNG too.

```tsx
<Origami model="crane" finish="sketch" size={360} interactive />
<Origami model="crane" finish="ink" size={72} />
```

The crane and rose default to sketch. The leaf defaults to ink. All three finishes work with `drawOrigami`.

The sheet collapses immediately along its existing creases. Both sides fold together, the neck and tail rise once, and the wings open as the beak turns down. Playback takes 2.4 seconds in the notebook. Dragging the slider or scrolling retraces that same motion. For the full sequence by hand, see the [traditional crane diagram](https://911memorial.org/sites/default/files/inline-files/origami-crane_0.pdf).

## Sketch rose

The [rose close-up](https://ui.dominicklee.net/?origami=rose#component/origami) opens on the finished bloom. Pull the slider back to see the cream edges tuck into the raspberry spiral. The two teal leaves fold under the petals. Drag to turn the drawing or switch on **Fold on scroll**.

```tsx
<Origami model="rose" finish="sketch" size={320} interactive />
```

## While a page loads

The [full-screen preview](https://ui.dominicklee.net/?origami=loading#component/origami) lets you pause or choose a single model. Use the same drawing as a loading fallback in your app. The controls belong to the preview.

```tsx
import { OrigamiLoader } from "@domlee/ui";
import "@domlee/ui/styles.css";

export function LoadingPage() {
  return <OrigamiLoader fullPage />;
}

export function Upload({ fraction }: { fraction: number }) {
  return <OrigamiLoader model="rose" label="Uploading" progress={fraction} />;
}
```

Mount the loader while data is pending and remove it as soon as the content is ready. By default it folds a crane, flattens it back to a square, then folds a rose. Pass `model="rose"` or `model="crane"` to repeat one piece. Omit `fullPage` for an inline drawing sized with `size`.

When the app knows the fraction complete, pass `progress` between 0 and 1. A single fold follows that value, using the crane by default, and the label reports the percentage. Without a value the loader announces a simple loading status. Use `paused` to freeze the loop. Reduced motion or `quiet` shows the finished drawing and keeps any percentage up to date.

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

The crane starts with a square two units wide. Each petal fold keeps the edge midpoint one unit from both free corners. The narrower folds bisect the angles at the two lower points. The renderer combines stacked layers, then uses articulated surfaces for the reverse folds and the opening of the back. These last steps approximate the flex of the paper and can allow layers to intersect. For a physical model, use the linked diagram.

The rose gathers four nested square pleats into a spiral before the edges turn outward. Its petals can stretch as they open. The two leaves in Sketch are separate folded shapes attached below the bloom.

A small software renderer projects the moving triangles onto a square canvas, tests depth per pixel, shades the faces, then inks visible edges and pencil marks. It keeps the grain stable and spends extra resolution on settled poses. It runs only on changes. For your own square canvas, use `drawOrigami(context, { model: "rose", progress: 0.85, turn: 20 })`. For a page without JavaScript, use a saved PNG.

To add a model, follow `src/lib/origami/leaf.ts`. Return a `Paper` for each point on the timeline, using shared vertices for the faces and strokes. Register it in `src/lib/origami.tsx`. Check the silhouette at small sizes, halfway through the fold and through a full turn.
