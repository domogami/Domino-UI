import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import "./notification-transition.css";

export interface NotificationTransitionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "direction"
> {
  /** Stable identity of the visible item. Content edits do not replay motion. */
  transitionKey: string | number;
  direction?: "next" | "previous" | "dismiss";
  quiet?: boolean;
  children: ReactNode;
}

type Item = { key: string; content: ReactNode };
type Pose = { transform: string; opacity: string };
const query = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (update: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
};
const readMotion = () => window.matchMedia(query).matches;
const serverMotion = () => true;
const milliseconds = (value: string, fallback: number) => {
  const number = parseFloat(value);
  return Number.isFinite(number)
    ? number * (value.trim().endsWith("ms") ? 1 : 1000)
    : fallback;
};

/** A directional paper exchange. Queue state and delivery announcements stay with the host. */
export function NotificationTransition({
  transitionKey,
  direction = "next",
  quiet = false,
  children,
  className = "",
  onFocusCapture,
  onBlurCapture,
  ...attributes
}: NotificationTransitionProps) {
  const key = `${typeof transitionKey}:${transitionKey}`;
  const root = useRef<HTMLDivElement>(null);
  const focusOrigin = useRef<{ key: string; node: HTMLElement } | null>(null);
  const owned = useRef(new Map<HTMLElement, Animation>());
  const measuredHeight = useRef<number | null>(null);
  const generation = useRef(0);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    readMotion,
    serverMotion,
  );
  const still = quiet || reduced;
  const [exchange, setExchange] = useState<{
    current: Item;
    departing: Item | null;
  }>({ current: { key, content: children }, departing: null });
  // Derive the old sheet before committing the new one. Keyed panels preserve
  // their real DOM/focus when a quick reversal brings the same sheet back.
  if (exchange.current.key !== key) {
    setExchange({
      current: { key, content: children },
      departing: still ? null : exchange.current,
    });
  } else if (exchange.current.content !== children) {
    setExchange({ ...exchange, current: { key, content: children } });
  }

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const request = ++generation.current;
    const current = element.querySelector<HTMLElement>(
      ':scope > [data-slot="current"]',
    );
    const departing = element.querySelector<HTMLElement>(
      ':scope > [data-slot="departing"]',
    );
    if (!current) return;
    const poses = new Map<HTMLElement, Pose>();
    // Read before cancelling: an interrupted sheet starts from its painted
    // position instead of snapping back to the beginning of a keyframe.
    for (const [node, animation] of owned.current) {
      if (node.isConnected && animation.playState !== "finished") {
        const style = getComputedStyle(node);
        poses.set(node, { transform: style.transform, opacity: style.opacity });
      }
    }
    const fromHeight = element.getBoundingClientRect().height;
    owned.current.forEach((animation) => animation.cancel());
    owned.current.clear();
    element.style.removeProperty("height");

    const origin = focusOrigin.current;
    if (
      origin &&
      origin.key !== key &&
      (document.activeElement === document.body ||
        departing?.contains(document.activeElement))
    ) {
      const controls = [
        ...current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]',
        ),
      ];
      const name =
        origin.node.getAttribute("aria-label") ??
        origin.node.textContent?.trim();
      const replacement =
        controls.find(
          (control) =>
            (control.getAttribute("aria-label") ??
              control.textContent?.trim()) === name,
        ) ?? controls[0];
      replacement?.focus({ preventScroll: true });
    }

    const finish = () => {
      if (generation.current !== request) return;
      owned.current.forEach((animation) => animation.cancel());
      owned.current.clear();
      element.style.removeProperty("height");
      measuredHeight.current = current.offsetHeight;
      setExchange((value) =>
        value.current.key === key && value.departing
          ? { current: value.current, departing: null }
          : value,
      );
    };
    if (still || !departing || typeof current.animate !== "function") {
      finish();
      return;
    }

    const style = getComputedStyle(element);
    const duration = milliseconds(
      style.getPropertyValue("--dm-notification-duration"),
      300,
    );
    const exitDuration = milliseconds(
      style.getPropertyValue("--dm-notification-exit-duration"),
      180,
    );
    const sign = direction === "previous" ? -1 : 1;
    const departingSign = direction === "dismiss" ? 1 : -sign;
    const easing =
      style.getPropertyValue("--dm-layer-easing").trim() ||
      "cubic-bezier(0.22, 1, 0.36, 1)";
    const enter = current.animate(
      [
        {
          transform: `translate(${sign * 22}px, 5px) rotate(${sign * 1.8}deg) scale(.985)`,
          opacity: 0,
          ...poses.get(current),
          offset: 0,
        },
        { opacity: 1, offset: 0.25 },
        {
          transform: `translate(${-sign * 1.5}px, -1px) rotate(${-sign * 0.25}deg) scale(1.002)`,
          opacity: 1,
          offset: 0.72,
        },
        { transform: "none", opacity: 1, offset: 1 },
      ],
      { duration, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)", fill: "both" },
    );
    const leave = departing.animate(
      [
        { transform: "none", opacity: 1, ...poses.get(departing), offset: 0 },
        { opacity: 0.85, offset: 0.45 },
        {
          transform: `translate(${departingSign * 30}px, ${direction === "dismiss" ? -12 : -4}px) rotate(${departingSign * 3}deg) scale(.97)`,
          opacity: 0,
          offset: 1,
        },
      ],
      {
        duration: exitDuration,
        easing: "cubic-bezier(0.4, 0, 0.8, 0.4)",
        fill: "both",
      },
    );
    owned.current.set(current, enter);
    owned.current.set(departing, leave);
    const toHeight = current.offsetHeight;
    const previousHeight = measuredHeight.current ?? fromHeight;
    if (Math.abs(previousHeight - toHeight) > 1 || poses.has(element)) {
      element.style.height = `${toHeight}px`;
      const height = element.animate(
        [
          { height: `${poses.has(element) ? fromHeight : previousHeight}px` },
          { height: `${toHeight}px` },
        ],
        { duration, easing, fill: "both" },
      );
      owned.current.set(element, height);
    }
    void Promise.allSettled(
      [...owned.current.values()].map((animation) => animation.finished),
    ).then(finish);
    return () => {
      generation.current++;
    };
  }, [key, quiet, reduced]);

  useLayoutEffect(() => {
    const current = root.current?.querySelector<HTMLElement>(
      ':scope > [data-slot="current"]',
    );
    if (!current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (!owned.current.size) measuredHeight.current = current.offsetHeight;
    });
    observer.observe(current);
    return () => observer.disconnect();
  }, [key]);

  useLayoutEffect(
    () => () => {
      generation.current++;
      owned.current.forEach((animation) => animation.cancel());
      owned.current.clear();
    },
    [],
  );

  return (
    <div
      {...attributes}
      ref={root}
      className={`dm-notification-transition ${className}`.trim()}
      data-direction={direction}
      data-quiet={still || undefined}
      onFocusCapture={(event) => {
        if ((event.target as HTMLElement).closest('[data-slot="current"]')) {
          focusOrigin.current = { key, node: event.target as HTMLElement };
        }
        onFocusCapture?.(event);
      }}
      onBlurCapture={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          focusOrigin.current = null;
        }
        onBlurCapture?.(event);
      }}
    >
      {exchange.departing && exchange.departing.key !== key && !still && (
        <div
          key={exchange.departing.key}
          className="dm-notification-transition__panel"
          data-slot="departing"
          inert
          aria-hidden="true"
          data-native-tap="none"
        >
          {exchange.departing.content}
        </div>
      )}
      <div
        key={key}
        className="dm-notification-transition__panel"
        data-slot="current"
      >
        {children}
      </div>
    </div>
  );
}
