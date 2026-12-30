import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { useQuietDrawing } from "./sketch-replay";
import { clamp, type Finish } from "./origami/paper";
import { crane } from "./origami/crane";
import { rose } from "./origami/rose";
import { leaf } from "./origami/leaf";
import { draw } from "./origami/draw";
import "./origami.css";

const models = { crane, rose, leaf };
export type OrigamiModel = keyof typeof models;
export interface OrigamiProps {
  model: OrigamiModel;
  /** Sketch is the default for the crane and rose. The leaf uses ink. */
  finish?: Finish;
  /** 0 is a flat sheet, 1 the finished fold. */
  progress?: number;
  /** Viewing angle in degrees. With onTurn, controls the angle. */
  turn?: number;
  /** Receive the new viewing angle after direct manipulation. */
  onTurn?: (degrees: number) => void;
  size?: CSSProperties["width"];
  /** Horizontal touch, mouse or keyboard rotation. Off for marginalia. */
  interactive?: boolean;
  /** Omit to keep a still illustration decorative. */
  label?: string;
  className?: string;
}

const wrap = (angle: number) => ((angle % 360) + 360) % 360;

/** Paint one square, transparent frame at the destination canvas resolution. */
export function drawOrigami(
  ctx: CanvasRenderingContext2D,
  {
    model,
    finish = model === "leaf" ? "ink" : "sketch",
    progress = 1,
    turn = 0,
  }: Pick<OrigamiProps, "model" | "progress" | "turn" | "finish">,
) {
  const fold = Number.isFinite(progress) ? clamp(progress) : 1;
  draw(
    ctx,
    models[model](fold, finish === "sketch"),
    Number.isFinite(turn) ? turn : 0,
    finish,
  );
}

export function Origami({
  model,
  finish = model === "leaf" ? "ink" : "sketch",
  progress = 1,
  turn,
  onTurn,
  size = 160,
  interactive = false,
  label,
  className = "",
}: OrigamiProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    angle: number;
    width: number;
    turning: boolean;
  } | null>(null);
  const [offset, setOffset] = useState(0);
  const controlled = turn !== undefined && onTurn !== undefined;
  const origin =
    typeof turn === "number" && Number.isFinite(turn) ? Math.round(turn) : 0;
  const rotation = wrap(controlled ? origin : origin + offset);
  const rotate = (value: number) => {
    const angle = wrap(Math.round(value));
    if (!controlled) setOffset(angle - origin);
    onTurn?.(angle);
  };
  const [width, setWidth] = useState(0);
  const fold = Number.isFinite(progress) ? clamp(progress) : 1;

  useEffect(() => {
    const canvas = ref.current!;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const paint = (resolution: number) => {
      if (canvas.width !== resolution || canvas.height !== resolution)
        canvas.width = canvas.height = resolution;
      drawOrigami(ctx, { model, progress: fold, turn: rotation, finish });
    };
    // Bound the work per frame on high-DPI phones. Resolve fine pencil
    // strokes at double resolution once a drag or scroll has settled.
    const full = Math.min(720, Math.ceil(width * 2));
    const preview = Math.min(full, 320);
    paint(preview);
    if (preview < full) {
      const id = window.setTimeout(() => paint(full), 120);
      return () => window.clearTimeout(id);
    }
  }, [model, finish, fold, rotation, width]);

  return (
    <canvas
      ref={ref}
      className={`dm-origami ${className}`.trim()}
      style={{ width: size }}
      data-model={model}
      data-finish={finish}
      data-progress={fold}
      data-native-tap="none"
      aria-label={label ?? (interactive ? `Turn paper ${model}` : undefined)}
      aria-hidden={(!interactive && !label) || undefined}
      role={interactive ? "slider" : label ? "img" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? 359 : undefined}
      aria-valuenow={interactive ? rotation : undefined}
      aria-valuetext={interactive ? `${rotation}°` : undefined}
      onKeyDown={(event) => {
        if (!interactive) return;
        const keys: Record<string, number> = {
          ArrowRight: rotation + 10,
          ArrowUp: rotation + 10,
          ArrowLeft: rotation - 10,
          ArrowDown: rotation - 10,
          Home: 0,
          End: 359,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        rotate(keys[event.key]);
      }}
      onPointerDown={(event) => {
        if (!interactive || !event.isPrimary || event.button !== 0) return;
        const canvas = event.currentTarget;
        canvas.setPointerCapture(event.pointerId);
        drag.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          angle: rotation,
          width: canvas.clientWidth,
          turning: false,
        };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!interactive || !start || event.pointerId !== start.id) return;
        const dx = event.clientX - start.x;
        if (
          !start.turning &&
          Math.abs(dx) <= Math.max(5, Math.abs(event.clientY - start.y))
        )
          return;
        start.turning = true;
        rotate(start.angle + (270 * dx) / start.width);
      }}
      onPointerUp={(event) => {
        const start = drag.current;
        if (!interactive || start?.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        if (!start.turning && Math.hypot(dx, event.clientY - start.y) <= 5) {
          const x =
            event.clientX - event.currentTarget.getBoundingClientRect().left;
          rotate(start.angle + (x < start.width / 2 ? -15 : 15));
        }
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    />
  );
}

/** One reversible timeline can drive several pieces without independent clocks. */
export function useOrigamiFold({ duration = 3200, quiet = false } = {}) {
  const still = useQuietDrawing(quiet);
  const [progress, setProgress] = useState(1);
  const [playback, setPlayback] = useState<{ from: number; to: 0 | 1 } | null>(
    null,
  );

  useEffect(() => {
    if (!playback) return;
    const { from, to } = playback;
    if (still || !Number.isFinite(duration) || duration <= 0) {
      setProgress(to);
      setPlayback(null);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const play = (now: number) => {
      const distance = Math.max(0, now - start) / duration;
      if (distance >= Math.abs(from - to)) {
        setProgress(to);
        setPlayback(null);
      } else {
        setProgress(from + (to ? distance : -distance));
        frame = requestAnimationFrame(play);
      }
    };
    frame = requestAnimationFrame(play);
    return () => cancelAnimationFrame(frame);
  }, [playback, still, duration]);

  const next: 0 | 1 = (playback?.to ?? progress) >= 1 ? 0 : 1;
  return {
    progress,
    next,
    toggle: () => setPlayback({ from: progress, to: next }),
    seek: (value: number) => {
      setPlayback(null);
      setProgress(Number.isFinite(value) ? clamp(value) : 1);
    },
  };
}

/** Measure a sticky first child over its parent's scroll travel. */
export function useOrigamiScroll(
  track: RefObject<HTMLElement | null>,
  {
    enabled = true,
    quiet = false,
  }: { enabled?: boolean; quiet?: boolean } = {},
) {
  const still = useQuietDrawing(quiet);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    const section = track.current;
    const page = section?.firstElementChild;
    if (!enabled || still || !section || !page) return;
    let frame = 0;
    let inset = 0,
      travel = 0;
    const read = () => {
      frame = 0;
      setProgress(
        travel > 0
          ? clamp((inset - section.getBoundingClientRect().top) / travel)
          : 1,
      );
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const measure = () => {
      inset = parseFloat(getComputedStyle(page).top) || 0;
      travel =
        section.getBoundingClientRect().height -
        page.getBoundingClientRect().height;
      scroll();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(page);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
    };
  }, [track, enabled, still]);
  return enabled && !still ? progress : 1;
}

/** A notebook margin bouquet. The paper heads sit on a single ink drawing. */
export function OrigamiSprig({
  size = 96,
  label,
  className = "",
}: Pick<OrigamiProps, "size" | "label" | "className">) {
  return (
    <span
      className={`dm-origami-sprig ${className}`.trim()}
      style={{ width: size }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
    >
      <svg
        viewBox="0 0 112 142"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.65"
        aria-hidden="true"
      >
        <path d="M38 45q-1 22 13 48t7 44M87 73q-3 13-17 25t-10 38M31 46l7 9 6-11m37 30 5 6 6-8" />
        <path d="M48 87Q31 72 18 72m49 31q12-9 29-9" />
        <path
          d="M51 121q8 2 15-2M58 122c-4 8-20 4-15-1q4-4 15 1 13-13 15-6c1 4-9 9-15 6l-7 14m8-13 10 9"
          stroke="#c34f5d"
        />
      </svg>
      <Origami model="leaf" size="44%" className="dm-origami-sprig__left" />
      <Origami model="leaf" size="38%" className="dm-origami-sprig__right" />
      <Origami model="rose" size="65%" className="dm-origami-sprig__flower" />
      <Origami
        model="rose"
        size="46%"
        turn={42}
        className="dm-origami-sprig__bud"
      />
    </span>
  );
}
