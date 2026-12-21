import { useState } from "react";
import { Button, Switch } from "../lib/components";
import { HandwrittenNote, SketchArrow } from "../lib/brand";
import { NotebookSketch, type NotebookSketchVariant } from "../lib/sketch";
import { HairlineSketch, type HairlineSketchVariant } from "../lib/hairline";
import { TripleBanner, BookmarkDrawing } from "../lib/journal-art";
import { useTheme } from "../lib/theme";
import { Icon } from "../Icons";
import { CodeBlock, PageIntro } from "./Foundations";
import "./sketchbook.css";

const originals: {
  variant: NotebookSketchVariant;
  title: string;
  caption: string;
  label: string;
}[] = [
  {
    variant: "notebook",
    title: "A page for today",
    caption: "what’s on my list today?",
    label: "An open bullet journal with checkboxes and a pen",
  },
  {
    variant: "flight",
    title: "Paper plane",
    caption: "take the scenic route",
    label: "A folded paper plane with a loose looping flight trail",
  },
  {
    variant: "garden",
    title: "My digital garden",
    caption: "somehow this one’s still alive",
    label: "A small leafy idea growing out of a stack of notebook pages",
  },
  {
    variant: "camera",
    title: "Instant camera",
    caption: "wait for it to develop",
    label: "A camera beside two instant photos",
  },
  {
    variant: "keyboard",
    title: "Mechanical keyboard",
    caption: "yes, I have opinions about switches",
    label: "A mechanical keyboard with a curly cable and a few teal keys",
  },
  {
    variant: "compass",
    title: "Off the map",
    caption: "I probably should’ve brought a map",
    label: "An open compass resting on a folded map with a wandering trail",
  },
];

const hairline: {
  variant: HairlineSketchVariant;
  title: string;
  caption: string;
  description: string;
}[] = [
  {
    variant: "riffle",
    title: "Notes to shuffle",
    caption: "shuffle the stack",
    description: "A tray of cards that gently lift toward your pointer",
  },
  {
    variant: "branches",
    title: "Follow a thread",
    caption: "everything connects, eventually",
    description:
      "A branching line of connected ideas that rises as you explore",
  },
  {
    variant: "loupe",
    title: "Look closer",
    caption: "there’s always another detail",
    description:
      "A magnifying glass that follows your pointer across a ruled page",
  },
];

const exampleCode = `import { NotebookSketch, HairlineSketch, TripleBanner, BookmarkDrawing } from '@domlee/ui';
import '@domlee/ui/styles.css';

// Original notebook artwork. Change replayKey to draw again.
<NotebookSketch variant="notebook" replayOnClick replayKey={0}
  label="An open journal with a pen and a checklist" />

// Actual Hairline artwork, with Domino's theme and motion rules.
<HairlineSketch variant="riffle" intensity={0.35} replayOnClick
  label="A tray of notes" />

// Real text grows each ribbon face. Colored folds join all three.
<TripleBanner lines={['Paper & patience', 'Open questions', 'Room to grow']}
  animate replayOnClick />
<BookmarkDrawing variant="notched" replayOnClick
  label="A bookmark with a notched end" />

// Both honor prefers-reduced-motion. quiet also stops pointer motion.
<NotebookSketch variant="garden" quiet />
<HairlineSketch variant="loupe" quiet />`;

export function SketchbookPage({ copy }: { copy: (text: string) => void }) {
  const [replay, setReplay] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [play, setPlay] = useState(false);
  const { theme } = useTheme();
  return (
    <div className="sketchbook-page">
      <PageIntro
        eyebrow="03 / DRAWN BY HAND"
        title="The sketchbook"
        description="I wanted to see if I could get an SVG to look like something I’d doodle in my notebook. You can tap any of these to watch it draw itself."
      >
        <HandwrittenNote className="sketchbook-intro-note" animate={false}>
          try the paper airplane <SketchArrow direction="down-right" />
        </HandwrittenNote>
      </PageIntro>

      <div
        className="sketchbook-controls"
        role="group"
        aria-label="Sketch motion"
      >
        <Switch
          label="Quiet sketches"
          checked={quiet}
          onChange={(event) => setQuiet(event.target.checked)}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setReplay((value) => value + 1)}
          disabled={quiet}
          icon={<Icon name="replay" size={15} />}
        >
          Draw again
        </Button>
        <span className="sketchbook-control-note">
          Click or tap a drawing to replay. Enter and Space work too.
        </span>
      </div>

      <section aria-labelledby="original-sketches-heading">
        <div className="section-heading sketchbook-section-heading">
          <div>
            <span className="sketchbook-kicker">01 / FROM MY NOTEBOOK</span>
            <h2 id="original-sketches-heading">What I’ve been drawing</h2>
          </div>
          <a
            className="sketchbook-component-link"
            href="#component/notebook-sketch"
          >
            Component & props <SketchArrow direction="up-right" />
          </a>
        </div>
        <div className="sketchbook-grid sketchbook-originals">
          {originals.map((drawing, index) => (
            <figure className="sketchbook-card" key={drawing.variant}>
              <div className="sketchbook-card-top">
                <span>FIG. {String(index + 1).padStart(2, "0")}</span>
                <span>ORIGINAL INK</span>
              </div>
              <div className="sketchbook-stage">
                <NotebookSketch
                  variant={drawing.variant}
                  label={drawing.label}
                  quiet={quiet}
                  replayKey={replay}
                  replayOnClick
                />
              </div>
              <figcaption>
                <h3>{drawing.title}</h3>
                <span className="sketchbook-hand">{drawing.caption}</span>
                <a
                  className="sketchbook-download"
                  href={`${import.meta.env.BASE_URL}sketches/${drawing.variant}-${theme}.svg`}
                  download
                >
                  Download SVG <Icon name="arrow" size={12} />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="sketchbook-section-note">
          If you’re using one of these in Obsidian, pick a theme before you
          download the SVG. The file keeps the colors you see here.
        </p>
      </section>

      <section
        className="sketchbook-journal"
        aria-labelledby="journal-art-heading"
      >
        <div className="section-heading sketchbook-section-heading">
          <div>
            <span className="sketchbook-kicker">02 / FOLDED INTO THE PAGE</span>
            <h2 id="journal-art-heading">Ribbons & bookmarks</h2>
          </div>
          <a
            className="sketchbook-component-link"
            href="#component/triple-banner"
          >
            The ribbon component <SketchArrow direction="up-right" />
          </a>
        </div>
        <div className="sketchbook-grid sketchbook-journal-grid">
          <figure className="sketchbook-card">
            <div className="sketchbook-card-top">
              <span>THREE GOOD THINGS</span>
              <span>ORIGINAL INK</span>
            </div>
            <div className="sketchbook-stage sketchbook-journal-stage">
              <TripleBanner
                lines={[
                  "Paper & patience",
                  "Open questions",
                  "Room to grow",
                ]}
                animate
                quiet={quiet}
                replayKey={replay}
                replayOnClick
              />
            </div>
            <figcaption>
              <h3>The triple ribbon</h3>
              <span className="sketchbook-hand">
                paper, ink, then lettering
              </span>
            </figcaption>
          </figure>
          {(["notched", "pointed"] as const).map((variant) => (
            <figure className="sketchbook-card" key={variant}>
              <div className="sketchbook-card-top">
                <span>
                  {variant === "notched" ? "V-CUT" : "ONE FINE POINT"}
                </span>
                <span>ORIGINAL INK</span>
              </div>
              <div className="sketchbook-stage sketchbook-journal-stage">
                <BookmarkDrawing
                  variant={variant}
                  label={
                    variant === "notched"
                      ? "A V-cut bookmark"
                      : "A pointed bookmark"
                  }
                  quiet={quiet}
                  replayKey={replay}
                  replayOnClick
                />
              </div>
              <figcaption>
                <h3>
                  {variant === "notched"
                    ? "Keep your place"
                    : "A thought to return to"}
                </h3>
                <span className="sketchbook-hand">
                  a fine teal seam
                </span>
                <a
                  className="sketchbook-download"
                  href="#component/bookmark-drawing"
                >
                  Component & props <Icon name="arrow" size={12} />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="sketchbook-section-note">
          I kept running into the edge of the ribbon with longer titles.
          Now the longest line sets the width of all three folds. On a phone,
          the text wraps and the ribbon gets taller.
        </p>
      </section>

      <aside className="sketchbook-margin" aria-label="Drawing style notes">
        <span className="sketchbook-hand">drawing notes</span>
        <div>
          <span className="sketchbook-line-sample" aria-hidden="true" /> Fine,
          rounded strokes
        </div>
        <div>
          <span className="sketchbook-color-sample" aria-hidden="true" /> One
          small accent
        </div>
        <div>
          <span className="sketchbook-hatch-sample" aria-hidden="true">
            ///
          </span>{" "}
          Hatching for shadows
        </div>
      </aside>

      <section aria-labelledby="hairline-sketches-heading">
        <div className="section-heading sketchbook-section-heading">
          <div>
            <span className="sketchbook-kicker">03 / ANOTHER KIND OF LINE</span>
            <h2 id="hairline-sketches-heading">Hairline, on paper</h2>
          </div>
          <a
            className="sketchbook-component-link"
            href="#component/hairline-sketch"
          >
            Component & props <SketchArrow direction="up-right" />
          </a>
        </div>
        <div className="sketchbook-hairline-tools">
          <p>
            Move your pointer over the drawings to shuffle the cards, lift
            a branch, or guide the magnifying glass.
          </p>
          <Switch
            label="Let Hairline wander"
            checked={play}
            disabled={quiet}
            onChange={(event) => setPlay(event.target.checked)}
          />
        </div>
        <div className="sketchbook-grid sketchbook-hairline">
          {hairline.map((drawing, index) => (
            <figure className="sketchbook-card" key={drawing.variant}>
              <div className="sketchbook-card-top">
                <span>
                  FIG. {String(index + originals.length + 1).padStart(2, "0")}
                </span>
                <span>HAIRLINE STUDY</span>
              </div>
              <div className="sketchbook-stage">
                <HairlineSketch
                  variant={drawing.variant}
                  label={drawing.description}
                  quiet={quiet}
                  play={play}
                  replayKey={replay}
                  replayOnClick
                />
              </div>
              <figcaption>
                <h3>{drawing.title}</h3>
                <span className="sketchbook-hand">{drawing.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="sketchbook-section-note">
          Figures by{" "}
          <a href="https://github.com/lucasmarkes/hairline">
            Hairline · Lucas Marques
          </a>
          , used under the{" "}
          <a href={`${import.meta.env.BASE_URL}licenses/hairline-MIT.txt`}>
            MIT license
          </a>
          . These keep their geometric character; the notebook drawings above
          are original artwork. Quiet mode stops both drawing and pointer
          motion.
        </p>
      </section>

      <section
        className="sketchbook-guidance"
        aria-labelledby="sketch-guidance-heading"
      >
        <div>
          <span className="sketchbook-kicker">A NOTE IN THE MARGIN</span>
          <h2 id="sketch-guidance-heading">Give the lines room to breathe</h2>
          <p>
            Use one drawing beside an empty state, a project introduction, or a
            garden note. Keep the useful words outside the artwork. Handwriting
            adds a short aside; body copy stays clear and readable.
          </p>
          <p>
            Hybrid keeps teal as the accent. Light uses the same paper and ink;
            dark turns the drawing into pale ink with a sage accent. Every
            drawing stays complete when motion is reduced.
          </p>
        </div>
        <div className="sketchbook-style-swatch">
          <span className="sketchbook-hand">one accent color per sketch</span>
          <SketchArrow direction="down-right" />
          <div className="sketchbook-style-rule" />
          <span>INK · PAPER · TEAL</span>
        </div>
      </section>
      <CodeBlock code={exampleCode} copy={copy} />
    </div>
  );
}
