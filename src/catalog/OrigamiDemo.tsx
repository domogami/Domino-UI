import { useEffect, useRef, useState } from "react";
import {
  drawOrigami,
  useOrigamiFold,
  Button,
  Origami,
  OrigamiSprig,
  Slider,
  Switch,
  useOrigamiScroll,
} from "../lib";
import { useQuietDrawing } from "../lib/sketch-replay";
import { Icon } from "../Icons";
import "./origami-demo.css";

function Piece({
  model,
  progress,
}: {
  model: "rose" | "crane";
  progress: number;
}) {
  const angle = useRef(0);
  const save = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawOrigami(ctx, { model, progress, turn: angle.current });
    const link = document.createElement("a");
    link.download = `paper-${model}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  const label = `Save paper ${model} as PNG`;
  return (
    <figure>
      <Origami
        model={model}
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
  const { progress: manual, toggle, seek, next } = useOrigamiFold();
  const [scroll, setScroll] = useState(false);
  const scrolling = scroll && !quiet;
  const scrub = useOrigamiScroll(track, { enabled: scrolling });
  const progress = scrolling ? scrub : manual;

  useEffect(() => {
    if (quiet) setScroll(false);
  }, [quiet]);

  return (
    <div className="origami-demo">
      <div className="origami-track" ref={track} data-scroll={scrolling}>
        <div className="origami-stage">
          <div className="origami-pair">
            <Piece model="rose" progress={progress} />
            <Piece model="crane" progress={progress} />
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
                : "Turn either piece with a tap, a drag or the arrow keys."}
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
        <Origami model="crane" size="14%" turn={130} />
      </div>
    </div>
  );
}
