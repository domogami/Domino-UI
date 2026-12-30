import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Origami } from "./origami";
import { clamp, ease } from "./origami/paper";
import { useQuietDrawing } from "./sketch-replay";
import "./origami-loader.css";

export interface OrigamiLoaderProps {
  model?: "crane" | "rose" | "alternate";
  /** Omit for a loop. A known fraction from 0 to 1 drives a single fold. */
  progress?: number;
  label?: string;
  size?: CSSProperties["width"];
  fullPage?: boolean;
  quiet?: boolean;
  paused?: boolean;
  className?: string;
}

// At the join the two drawings share the same square, tilt and size.
// Only the pencil and crease pattern change while the sheet is flat.
const foldEnd = 1900;
const holdEnd = 3650;
const flat = 5050;
const cycle = 5450;

function useLoadingClock(running: boolean) {
  const time = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = 0;
    let timer = 0;
    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    }
    function tick(now: number) {
      if (now - last < 32) {
        frame = requestAnimationFrame(tick);
        return;
      }
      time.current = (time.current + now - last) % (2 * cycle);
      last = now;
      setElapsed(time.current);
      const step = time.current % cycle;
      if (step >= foldEnd && step < holdEnd) {
        timer = window.setTimeout(() => {
          frame = requestAnimationFrame(tick);
        }, holdEnd - step);
      } else frame = requestAnimationFrame(tick);
    }
    function resume() {
      stop();
      last = performance.now();
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }
    resume();
    document.addEventListener("visibilitychange", resume);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [running]);
  return elapsed;
}

/** Mount while the page or region is pending. Unmount as soon as it is ready. */
export function OrigamiLoader({
  model = "alternate",
  progress,
  label = "Loading",
  size,
  quiet = false,
  paused = false,
  fullPage = false,
  className = "",
}: OrigamiLoaderProps) {
  const still = useQuietDrawing(quiet);
  const known = typeof progress === "number" && Number.isFinite(progress);
  const elapsed = useLoadingClock(!known && !paused && !still);
  const step = elapsed % cycle;
  const primary =
    model === "alternate"
      ? known || still || elapsed < cycle
        ? "crane"
        : "rose"
      : model;
  const value = known ? clamp(progress) : undefined;
  const fold = still
    ? 1
    : (value ??
      Math.min(1, step / foldEnd, clamp((flat - step) / (flat - holdEnd))));
  const handoff = model === "alternate" && !still && !known && step >= flat;
  const percent = value === undefined ? undefined : Math.round(value * 100);
  return (
    <div
      className={`dm-origami-loader ${className}`.trim()}
      data-page={fullPage}
      data-still={paused || still}
      role={known ? "progressbar" : "status"}
      aria-label={label}
      aria-valuenow={percent}
    >
      <div
        className="dm-origami-loader__drawing"
        style={{ width: size }}
        aria-hidden="true"
      >
        {fullPage && (
          <svg
            className="dm-origami-loader__margins"
            viewBox="0 0 510 348"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path
              opacity=".53"
              strokeDasharray="5 7"
              d="M7 187C72 228 93 133 52 153S70 242 137 214"
            />
            <path
              d="M432 57q-1 16-15 20 17 0 20 16 0-15 14-20-15-1-19-16Z"
              fill="#f7c365"
            />
            <path
              d="M408 100l3 13m-8-5 13-3m36-73-2 8m-3-5 8 2"
              stroke="var(--dm-accent)"
              strokeWidth="2.3"
            />
            <path d="M99 64l4 14m-10-5 14-5m-27 15-1 6m-3-3 7 1" opacity=".6" />
            <path
              d="M415 244q-3 13-14 16 13 1 16 13 0-13 11-16-11-2-13-13Z"
              fill="var(--dm-peach)"
            />
          </svg>
        )}
        <Origami model={primary} progress={fold} finish="sketch" size="100%" />
        {handoff && (
          <div
            className="dm-origami-loader__sheet"
            style={{ opacity: ease(step, flat, cycle) }}
          >
            <Origami
              model={primary === "crane" ? "rose" : "crane"}
              progress={0}
              finish="sketch"
              size="100%"
            />
          </div>
        )}
      </div>
      <div className="dm-origami-loader__label" aria-hidden="true">
        {label}
        {known ? (
          <span> {percent}%</span>
        ) : (
          <span className="dm-origami-loader__dots">
            <i>.</i>
            <i>.</i>
            <i>.</i>
          </span>
        )}
        <svg
          viewBox="0 0 120 12"
          preserveAspectRatio="none"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
        >
          <path d="M3 9Q49 -1 116 4" strokeWidth="2.1" />
          <path d="M19 10Q73 3 104 6" strokeWidth="1.2" opacity=".6" />
        </svg>
      </div>
    </div>
  );
}
