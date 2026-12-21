import {
  createContext,
  forwardRef,
  useContext,
  type InputHTMLAttributes,
} from "react";
import "./switch-motion.css";

// A regular Switch only opts into native feedback within a provider.
export const SwitchFeedbackContext = createContext(false);

type SwitchControlProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  switch?: string;
  "data-haptic"?: string;
};

export const SwitchControl = forwardRef<HTMLInputElement, SwitchControlProps>(
  function SwitchControl({ className = "", ...props }, ref) {
    const feedback = useContext(SwitchFeedbackContext);
    const optOut =
      props["data-haptic"] === "none" || props["data-haptic"] === "manual";
    return (
      <span className="dm-switch__control">
        <input
          {...props}
          {...{
            switch: optOut
              ? undefined
              : (props.switch ?? (feedback ? "" : undefined)),
          }}
          ref={ref}
          type="checkbox"
          className={`dm-switch__input ${className}`.trim()}
        />
        <span className="dm-switch__track" aria-hidden="true" />
      </span>
    );
  },
);
