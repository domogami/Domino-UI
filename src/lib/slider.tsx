import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import "./slider.css";

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: ReactNode;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  /** Accessible names for optional single-step controls. Requires a discrete step. */
  stepButtons?: { decrease: string; increase: string };
  "data-haptic"?: string;
  "data-native-tap"?: string;
}

const useRangeLayoutEffect =
  typeof document === "undefined" ? useEffect : useLayoutEffect;

const rail = "M0 22Q81 20.7 179 22T315 21.8Q361 21.3 400 22";
const ink =
  "M13 1.6C18.7 1.4 22.7 5.6 22.4 12.1C22.2 18.7 18.3 22.5 11.8 22.6C5.7 22.7 1.1 18 1.6 11.6C2 6 6.7 1.8 13 1.6Z";

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    showValue = true,
    formatValue,
    stepButtons,
    className,
    id,
    value,
    defaultValue = 50,
    onChange,
    ...props
  },
  ref,
) {
  const generated = useId();
  const fieldId = id ?? generated;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  const min = Number(props.min) || 0;
  const max = props.max == null || props.max === "" ? 100 : Number(props.max);
  const [pressed, setPressed] = useState(false);
  const [current, setCurrent] = useState(() =>
    Math.max(min, Math.min(max, Number(value ?? defaultValue))),
  );

  // Let the browser handle step snapping, fractional values and changing limits.
  useRangeLayoutEffect(() => {
    setCurrent(input.current!.valueAsNumber);
  }, [value, defaultValue, props.min, props.max, props.step]);

  useEffect(() => {
    const range = input.current!;
    const form = range.form;
    if (!form || value != null) return;
    // A reset listener (even its microtasks) can run before the default action.
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCurrent(range.valueAsNumber));
    };
    form.addEventListener("reset", reset);
    return () => {
      cancelAnimationFrame(frame);
      form.removeEventListener("reset", reset);
    };
  }, [props.form, value]);

  const fraction = max > min ? (current - min) / (max - min) : 0;
  const formatted = formatValue?.(current);
  const step = Number(props.step) > 0 ? Number(props.step) : 1;
  const steps = stepButtons && props.step !== "any" ? stepButtons : null;
  // For small, evenly divided ranges put a mark at every stop. Keep long
  // or continuous ranges readable with twenty divisions.
  const stops = (max - min) / step;
  const divisions =
    Number.isInteger(stops) && stops > 0 && stops <= 20 && props.step !== "any"
      ? stops
      : 20;
  const quiet =
    props["data-haptic"] === "none" || props["data-haptic"] === "manual";
  const nudge = (direction: -1 | 1) => {
    const range = input.current!;
    const before = range.value;
    // Let the native input handle decimal rounding, constraints and form state.
    range.stepUp(direction);
    if (range.value !== before)
      range.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const button = (direction: -1 | 1, name: string) => (
    <button
      type="button"
      className="dm-slider__step"
      aria-label={name}
      aria-controls={fieldId}
      aria-describedby={showValue ? `${fieldId}-value` : undefined}
      data-haptic={quiet ? "none" : "selection"}
      data-native-tap={props["data-native-tap"]}
      disabled={
        props.disabled ||
        (direction < 0 ? current <= min : (max - current) / step < 1 - 1e-9)
      }
      onClick={() => nudge(direction)}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path
          d="M15.5 2.5C23.9 2.3 29.5 7.7 29.2 16.4C29 24.1 23.6 29.4 15.7 29.3C8.6 29.2 2.3 24.3 2.7 15.6C3 8 8.5 2.8 15.5 2.5Z"
          strokeWidth="1.5"
        />
        <path d="M10.6 16.2Q15 15.8 21.4 16" strokeWidth="2.1" />
        {direction > 0 && (
          <path d="M16.2 10.6Q15.8 15.7 16 21.4" strokeWidth="2.1" />
        )}
      </svg>
    </button>
  );
  return (
    <div className={`dm-slider ${className ?? ""}`.trim()} dir={props.dir}>
      <div className="dm-slider__label">
        <label htmlFor={fieldId} className="dm-field__label">
          {label}
        </label>
        {(showValue || steps) && (
          <div className="dm-slider__reading">
            {steps && button(-1, steps.decrease)}
            {showValue && (
              <output
                id={`${fieldId}-value`}
                htmlFor={fieldId}
                dir="auto"
                aria-live="off"
              >
                {formatted ?? current}
              </output>
            )}
            {steps && button(1, steps.increase)}
          </div>
        )}
      </div>
      <div
        className="dm-slider__control"
        data-pressed={pressed || undefined}
        onPointerDownCapture={(event) => {
          // Touch does not consistently set :active on native ranges.
          if (
            event.isPrimary &&
            event.pointerType !== "mouse" &&
            !props.disabled
          )
            setPressed(true);
        }}
        onPointerUpCapture={() => setPressed(false)}
        onPointerCancelCapture={() => setPressed(false)}
        onLostPointerCapture={() => setPressed(false)}
        onBlur={() => setPressed(false)}
      >
        <input
          {...props}
          ref={input}
          id={fieldId}
          type="range"
          data-dm-slider=""
          value={value}
          defaultValue={value == null ? defaultValue : undefined}
          aria-valuetext={props["aria-valuetext"] ?? formatted}
          onChange={(event) => {
            if (value == null) setCurrent(event.currentTarget.valueAsNumber);
            onChange?.(event);
          }}
        />
        <span
          className="dm-slider__ruler"
          aria-hidden="true"
          style={{ "--dm-position": `${fraction * 100}%` } as CSSProperties}
        >
          <svg
            viewBox="0 0 400 44"
            preserveAspectRatio="none"
            fill="none"
            strokeLinecap="round"
          >
            {Array.from({ length: divisions + 1 }, (_, i) => {
              const passed = i / divisions <= fraction + 1e-9;
              const major = i % 5 === 0 || i === divisions;
              const x = Math.min(399, Math.max(1, (i * 400) / divisions));
              return (
                <path
                  key={i}
                  className="dm-slider__tick"
                  data-filled={passed || undefined}
                  d={`M${x} 31v${major ? 7 : 3.5}`}
                />
              );
            })}
            <path className="dm-slider__rail" d={rail} />
            <path className="dm-slider__fill" d={rail} />
          </svg>
          <span className="dm-slider__thumb">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path
                d={ink}
                fill="var(--dm-ink)"
                opacity=".18"
                transform="translate(1 2.5)"
              />
              <path className="dm-slider__disc" d={ink} />
              <path
                fill="var(--dm-accent-ink)"
                d="M5.1 11.2C5.2 8.5 7.8 5.1 11.2 5C12 5 12.3 6.1 11.5 6.5Q7.7 8.2 6.6 11.5C6.4 12.4 5 12.2 5.1 11.2Z"
              />
              <path
                className="dm-slider__marks"
                d="M3 1l-2.7-3M11.5-2l.3-4.5M20 1l3-3.5"
              />
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
});
