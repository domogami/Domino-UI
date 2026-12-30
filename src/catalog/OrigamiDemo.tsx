import { useEffect, useRef, useState } from "react";
import {
  drawOrigami,
  useOrigamiFold,
  Button,
  Origami,
  type OrigamiProps,
  OrigamiSprig,
  RadioGroup,
  Slider,
  Switch,
  useOrigamiScroll,
} from "../lib";
import { useQuietDrawing } from "../lib/sketch-replay";
import { Icon } from "../Icons";
import "./origami-demo.css";

type Finish = NonNullable<OrigamiProps["finish"]>;
const views = [
  { id: "both", label: "Both", action: "Show both" },
  { id: "rose", label: "Rose", action: "Enlarge rose" },
  { id: "crane", label: "Crane", action: "Enlarge crane" },
] as const;
type View = (typeof views)[number]["id"];

function Piece({
  model,
  progress,
  finish,
  hidden,
}: {
  model: "rose" | "crane";
  progress: number;
  finish: Finish;
  hidden?: boolean;
}) {
  const angle = useRef(0);
  const save = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawOrigami(ctx, { model, progress, turn: angle.current, finish });
    const link = document.createElement("a");
    link.download = `paper-${model}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  const label = `Save paper ${model} as PNG`;
  return (
    <figure hidden={hidden}>
      <Origami
        model={model}
        finish={finish}
        size="100%"
        progress={progress}
        interactive
        onTurn={(value) => {
          angle.current = value;
        }}
      />
      <figcaption>
        Paper {model}
        <button type="button" title={label} aria-label={label} onClick={save}>
          <Icon name="download" size={16} />
        </button>
      </figcaption>
    </figure>
  );
}

export function OrigamiDemo() {
  const track = useRef<HTMLDivElement>(null);
  const quiet = useQuietDrawing(false);
  const {
    progress: manual,
    toggle,
    seek,
    next,
  } = useOrigamiFold({ duration: 2400 });
  const [scroll, setScroll] = useState(false);
  const [finish, setFinish] = useState<Finish>("sketch");
  const [view, setView] = useState<View>(() => {
    const subject = new URLSearchParams(window.location.search).get("origami");
    return subject === "rose" || subject === "crane" ? subject : "both";
  });
  const enlarged = view !== "both";
  const scrolling = scroll && !quiet;
  const alignment = scrolling ? "track" : enlarged ? "stage" : null;

  useEffect(() => {
    if (!alignment) return;
    // Wait for the notebook's route reset or the last focus scroll, then
    // align the paper before useOrigamiScroll measures the first fold.
    const frame = requestAnimationFrame(() => {
      const target =
        alignment === "track"
          ? track.current
          : track.current?.firstElementChild;
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [alignment]);

  const scrub = useOrigamiScroll(track, { enabled: scrolling });
  const progress = scrolling ? scrub : manual;

  useEffect(() => {
    if (quiet) setScroll(false);
  }, [quiet]);

  return (
    <div className="origami-demo">
      <div className="origami-track" ref={track} data-scroll={scrolling}>
        <div className="origami-stage">
          <div className="origami-view">
            <div className="origami-subjects" role="group" aria-label="View">
              {views.map(({ id, label, action }) => (
                <button
                  key={id}
                  type="button"
                  aria-label={action}
                  title={action}
                  aria-pressed={view === id}
                  data-native-tap="none"
                  onClick={() => setView(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <RadioGroup
              label="Finish"
              orientation="horizontal"
              options={[
                { label: "Sketch", value: "sketch" },
                { label: "Paper", value: "paper" },
                { label: "Ink", value: "ink" },
              ]}
              value={finish}
              onValueChange={(value) =>
                setFinish(
                  value === "paper" || value === "ink" ? value : "sketch",
                )
              }
            />
          </div>
          <div className="origami-pair" data-enlarged={enlarged}>
            <Piece
              model="rose"
              finish={finish}
              progress={progress}
              hidden={view === "crane"}
            />
            <Piece
              model="crane"
              finish={finish}
              progress={progress}
              hidden={view === "rose"}
            />
            <span className="origami-turn" aria-hidden="true">
              Drag to turn
              <svg
                viewBox="0 0 94 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6Q43 25 90 6M7 15 2 5l11-2m68 0 10 2-4 10" />
              </svg>
            </span>
          </div>
          <div className="origami-controls">
            <Button variant="primary" disabled={scrolling} onClick={toggle}>
              {next ? "Fold" : "Unfold"}
            </Button>
            <Slider
              label="Fold progress"
              min={0}
              max={100}
              step={1}
              value={Math.round(progress * 100)}
              formatValue={(value) => value + "%"}
              disabled={scrolling}
              onChange={(event) => seek(event.target.valueAsNumber / 100)}
            />
            <Switch
              label="Fold on scroll"
              checked={scrolling}
              disabled={quiet}
              onChange={(event) => {
                seek(progress);
                setScroll(event.target.checked);
                if (!event.target.checked && !enlarged) {
                  track.current?.scrollIntoView({
                    block: "start",
                    behavior: "instant",
                  });
                }
              }}
            />
          </div>
          <p className="origami-hint">
            {scrolling
              ? "Scroll down to fold, up to unfold."
              : quiet
                ? "Reduced motion is on. Use the slider to set a fold."
                : "Tap, drag or use the arrow keys to turn the paper."}
          </p>
        </div>
      </div>
      <a
        className="text-link origami-loader-link"
        href="?origami=loading#component/origami"
      >
        Preview the full-screen loader <Icon name="arrow" size={16} />
      </a>
      <div className="origami-letter">
        <OrigamiSprig size="24%" />
        <span>I folded you a garden.</span>
        <svg
          viewBox="0 0 120 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path
            d="M1 39Q40 65 63 34C80 7 45 17 64 30Q81 39 110 13"
            strokeDasharray="3 5"
          />
        </svg>
        <Origami model="crane" finish="sketch" size="14%" turn={55} />
      </div>
    </div>
  );
}
