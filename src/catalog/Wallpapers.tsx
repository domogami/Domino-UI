import { useRef, useState } from "react";
import { Icon } from "../Icons";
import { Chevron } from "../lib/chevron";
import { Button } from "../lib/components";
import { PageIntro } from "./Foundations";
import "./wallpapers.css";

type Scene = [slug: string, title: string, description: string];
const landscapes: Scene[] = [
  ["foxfire", "Foxfire", "A fox curls up under a persimmon moon."],
  [
    "observatory",
    "Observatory",
    "A brass telescope catches a comet passing a ringed planet.",
  ],
  [
    "bloom",
    "Bloom",
    "A paper butterfly drifts from the tulips to a flower moon.",
  ],
  [
    "nightline",
    "Nightline",
    "A train trails stars across a bridge. The moon is a punched ticket.",
  ],
  [
    "farshore",
    "Farshore",
    "A lighthouse sends a beam across the bay to the crane.",
  ],
  ["side-b", "Side B", "A cassette unwinds beneath a vinyl moon."],
  [
    "balloon",
    "Balloon",
    "Striped balloons drift above the last clouds of the day.",
  ],
  [
    "afterglow",
    "Afterglow",
    "Golden leaves drift from a windswept tree on a floating island.",
  ],
];
const focus: Scene[] = [
  ["work", "Work", "A paper plane takes off from an open notebook."],
  ["sleep", "Sleep", "A blue whale sends stars up to the crescent moon."],
  ["fitness", "Fitness", "A winding path leads to a flag at the summit."],
  [
    "do-not-disturb",
    "Do Not Disturb",
    "One cabin window shines across a still lake.",
  ],
  ["personal", "Personal", "Two cranes trace a heart in the night sky."],
];
const scenes = [...landscapes, ...focus];
const assets = `${import.meta.env.BASE_URL}wallpapers/`;
const number = (n: number) => String(n).padStart(2, "0");

// At equal height, the Duo cover takes the rightmost 2,639 pixels.
const coverFraction = 2639 / 5459;

export function Wallpapers() {
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(100);
  const [sliding, setSliding] = useState(false);
  const preview = useRef<HTMLButtonElement>(null);
  const [slug, title, description] = scenes[index];
  const source = assets + slug;
  const folded = reveal < 50;

  function select(scene: Scene) {
    setIndex(scenes.indexOf(scene));
    preview.current?.focus({ preventScroll: true });
    preview.current?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div className="wallpapers">
      <div className="wallpapers-header">
        <PageIntro
          eyebrow="03 / NIGHTFOLD"
          title="Wallpapers"
          description="A paper crane on the cover, a surprise inside. Tap to fold the iPhone Duo preview."
        />
        <a
          className="dm-button dm-button--primary"
          href={assets + "nightfold.zip"}
          download
        >
          <Icon name="download" size={17} /> Download all {scenes.length} · ZIP
        </a>
      </div>

      <section className="nightfold" aria-label="Wallpaper preview">
        <button
          type="button"
          className="nightfold-stage"
          ref={preview}
          aria-label={folded ? "Unfold wallpaper" : "Fold wallpaper"}
          data-native-tap="none"
          onClick={() => setReveal(folded ? 100 : 0)}
        >
          <img
            src={source + ".svg"}
            alt=""
            draggable={false}
            className={sliding ? "is-sliding" : undefined}
            style={{
              width: `${coverFraction * 100 + (1 - coverFraction) * reveal}%`,
            }}
          />
        </button>

        <div className="nightfold-info">
          <div className="nightfold-nav">
            <span>
              NO. {number(index + 1)} / {number(scenes.length)}
            </span>
            {([-1, 1] as const).map((step) => (
              <Button
                key={step}
                variant="secondary"
                size="sm"
                aria-label={step < 0 ? "Previous wallpaper" : "Next wallpaper"}
                onClick={() =>
                  setIndex((index + step + scenes.length) % scenes.length)
                }
              >
                <Chevron direction={step < 0 ? "left" : "right"} size={18} />
              </Button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h2>{title}</h2>
            <p className="nightfold-caption">{description}</p>
          </div>
          <div className="nightfold-reveal">
            <button
              type="button"
              onClick={() => setReveal(0)}
              aria-pressed={reveal === 0}
            >
              Folded
            </button>
            <input
              type="range"
              aria-label="Wallpaper reveal"
              min="0"
              max="100"
              aria-valuetext={
                reveal === 0
                  ? "Folded"
                  : reveal === 100
                    ? "Open"
                    : `${reveal}% open`
              }
              value={reveal}
              onChange={(e) => setReveal(Number(e.target.value))}
              onPointerDown={() => setSliding(true)}
              onPointerUp={() => setSliding(false)}
              onPointerCancel={() => setSliding(false)}
              onBlur={() => setSliding(false)}
            />
            <button
              type="button"
              onClick={() => setReveal(100)}
              aria-pressed={reveal === 100}
            >
              Open
            </button>
          </div>
          <div className="nightfold-files">
            {(
              [
                ["cover", "Cover", "2639 × 3840"],
                ["open", "Open", "5459 × 3840"],
              ] as const
            ).map(([format, label, size]) => (
              <a
                key={format}
                className="dm-button dm-button--secondary"
                href={source + "-" + format + ".png"}
                download
                aria-label={`Download ${title} ${label} PNG, ${size}`}
              >
                <Icon name="download" size={16} />
                <span>
                  {label} PNG<small>{size}</small>
                </span>
              </a>
            ))}
          </div>
          <a className="nightfold-source" href={source + ".svg"} download>
            Editable SVG <Icon name="download" size={14} />
          </a>
        </div>
      </section>

      {[landscapes, focus].map((group, i) => (
        <section
          className="nightfold-gallery"
          key={i}
          aria-labelledby={"nightfold-" + i}
        >
          <h2 id={"nightfold-" + i}>
            {i === 0 ? "After hours" : "Focus modes"}{" "}
            <small>{number(group.length)}</small>
          </h2>
          <div className="nightfold-grid">
            {group.map((scene) => (
              <button
                type="button"
                key={scene[0]}
                aria-label={"Preview " + scene[1]}
                aria-pressed={scene[0] === slug}
                data-native-tap="none"
                onClick={() => select(scene)}
              >
                <img
                  loading="lazy"
                  src={assets + scene[0] + ".svg"}
                  alt=""
                  width="5459"
                  height="3840"
                />
                <span>
                  {scene[1]}{" "}
                  {scene[0] === slug && <Icon name="check" size={16} />}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="nightfold-note">
        The cover is the right edge of the open image. If you use one file for
        both screens, choose the open PNG and align the cover crop to the right.
      </p>
    </div>
  );
}
