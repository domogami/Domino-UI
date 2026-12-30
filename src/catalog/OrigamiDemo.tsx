import { useEffect, useRef, useState } from "react";
import {
  drawOrigami,
  useOrigamiFold,
  Button,
  Origami,
  OrigamiSprig,
  RadioGroup,
  Slider,
  Switch,
  useOrigamiScroll,
} from "../lib";
import { useQuietDrawing } from "../lib/sketch-replay";
import { Icon } from "../Icons";
import "./origami-demo.css";

type Finish = "paper" | "ink";

function craneStep(progress: number) {
  if (!progress) return "Square sheet";
  if (progress < 0.16) return "Pre-creases";
  if (progress < 0.36) return "Square base";
  if (progress < 0.415) return "First petal fold";
  if (progress < 0.47) return "Turn over";
  if (progress < 0.58) return "Second petal fold";
  if (progress < 0.6) return "Bird base";
  if (progress < 0.67) return "Narrow the points";
  if (progress < 0.73) return "Crease the legs";
  if (progress < 0.83) return "Neck and tail";
  if (progress < 0.89) return "Reverse the beak";
  if (progress < 1) return "Spread the wings";
  return "Paper crane";
}

function Piece({
  model,
  progress,
  finish,
  hidden,
  enlarged,
}: {
  model: "rose" | "crane";
  progress: number;
  finish: Finish;
  hidden?: boolean;
  enlarged?: boolean;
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
        {enlarged ? craneStep(progress) : `Paper ${model}`}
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
  } = useOrigamiFold({ duration: 5600 });
  const [scroll, setScroll] = useState(false);
  const [finish, setFinish] = useState<Finish>("paper");
  const [enlarged, setEnlarged] = useState(
    () =>
      new URLSearchParams(window.location.search).get("origami") === "crane",
  );
  const scrolling = scroll && !quiet;
  const scrub = useOrigamiScroll(track, { enabled: scrolling });
  const progress = scrolling ? scrub : manual;
  const viewLabel = enlarged ? "Show both" : "Enlarge crane";

  useEffect(() => {
    if (!enlarged || scrolling) return;
    // Let the notebook reset its route before framing a linked close-up.
    const frame = requestAnimationFrame(() =>
      track.current?.firstElementChild?.scrollIntoView({
        block: "start",
        behavior: "instant",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [enlarged, scrolling]);

  useEffect(() => {
    if (quiet) setScroll(false);
  }, [quiet]);

  return (
    <div className="origami-demo">
      <div className="origami-track" ref={track} data-scroll={scrolling}>
        <div className="origami-stage">
          <div className="origami-view">
            <RadioGroup
              label="Crane finish"
              orientation="horizontal"
              options={[
                { label: "Paper", value: "paper" },
                { label: "Ink", value: "ink" },
              ]}
              value={finish}
              onValueChange={(value) =>
                setFinish(value === "ink" ? "ink" : "paper")
              }
            />
            <button
              type="button"
              aria-label={viewLabel}
              title={viewLabel}
              data-native-tap="none"
              onClick={() => setEnlarged(!enlarged)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path
                  d={
                    enlarged
                      ? "M3 8h5V3M12 3v5h5M3 12h5v5M12 17v-5h5"
                      : "M3 8V3h5M12 3h5v5M3 12v5h5M12 17h5v-5"
                  }
                />
              </svg>
              <span>{viewLabel}</span>
            </button>
          </div>
          <div className="origami-pair" data-enlarged={enlarged}>
            <Piece
              model="rose"
              finish="ink"
              progress={progress}
              hidden={enlarged}
            />
            <Piece
              model="crane"
              finish={finish}
              progress={progress}
              enlarged={enlarged}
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
                track.current?.scrollIntoView({
                  block: "start",
                  behavior: "instant",
                });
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
        <Origami model="crane" finish="ink" size="14%" turn={55} />
      </div>
    </div>
  );
}
