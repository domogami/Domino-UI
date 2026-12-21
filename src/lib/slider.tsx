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
}

const useRangeLayoutEffect =
  typeof document === "undefined" ? useEffect : useLayoutEffect;

const rail = "M0 22Q81 20.7 179 22T315 21.8Q361 21.3 400 22";

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    showValue = true,
    formatValue,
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
  return (
    <div className={`dm-slider ${className ?? ""}`.trim()} dir={props.dir}>
      <div className="dm-slider__label">
        <label htmlFor={fieldId} className="dm-field__label">
          {label}
        </label>
        {showValue && (
          <output htmlFor={fieldId} dir="auto" aria-live="off">
            {formatted ?? current}
          </output>
        )}
      </div>
      <div className="dm-slider__control">
        <input
          {...props}
          ref={input}
          id={fieldId}
          type="range"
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
          <svg viewBox="0 0 400 44" preserveAspectRatio="none" fill="none" strokeLinecap="round">
            <path className="dm-slider__ticks" d="M1 30v7m19-7v3m20-3v3.5m20-3.5v3m20-3v3m20-3v6m20-6v3m20-3v3m20-3v3.5m20-3.5v3m20-3v7m20-7v3m20-3v3m20-3v3.5m20-3.5v3m20-3v6m20-6v3m20-3v3m20-3v3.5m20-3.5v3m19-3v7" />
            <path className="dm-slider__rail" d={rail} />
            <path className="dm-slider__fill" d={rail} />
          </svg>
          <span className="dm-slider__thumb">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round">
              <path className="dm-slider__disc" d="M12 1.5C18 1.2 22.8 5.8 22.5 12C22.2 18.3 18.4 22.7 12 22.5C5.7 22.4 1.1 18.1 1.5 11.8Q2 2 12 1.5Z" />
              <path stroke="var(--dm-accent-ink)" d="M11 8.5L9 15M15.2 9L13 15.5" />
              <path className="dm-slider__marks" d="M4-1l-2.5-3M11.5-3l.3-4.5M19-1l3-3.5" />
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
});
