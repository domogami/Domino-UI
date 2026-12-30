import { useEffect, useState } from "react";
import { OrigamiLoader, type OrigamiLoaderProps } from "../lib";
import { useQuietDrawing } from "../lib/sketch-replay";
import { Icon } from "../Icons";
import "./origami-loading-page.css";

const options = [
  ["crane", "Crane"],
  ["alternate", "Both"],
  ["rose", "Rose"],
] as const;

export function OrigamiLoadingPage() {
  const quiet = useQuietDrawing(false);
  const [paused, setPaused] = useState(false);
  const [model, setModel] = useState<OrigamiLoaderProps["model"]>("alternate");
  useEffect(() => {
    document.title = "Origami loading preview · Domino UI";
  }, []);
  return (
    <main
      className="fold-preview"
      id="main-content"
      aria-label="Origami loading preview"
    >
      <header>
        <a href="./#component/origami">
          <Icon name="arrow" size={18} /> Origami
        </a>
        {quiet ? (
          <span>Reduced motion</span>
        ) : (
          <button type="button" onClick={() => setPaused(!paused)}>
            <svg
              viewBox="0 0 20 20"
              width="17"
              height="17"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={paused ? "M5 3 17 10 5 17Z" : "M4 3h4v14H4zM12 3h4v14h-4z"}
              />
            </svg>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </header>
      <OrigamiLoader model={model} paused={paused} fullPage />
      <div
        className="fold-preview__selector"
        role="group"
        aria-label="Loading animation"
      >
        {options.map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={model === id}
            onClick={() => setModel(id)}
          >
            {name}
            <svg
              aria-hidden="true"
              viewBox="0 0 88 44"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
            >
              <path
                strokeWidth="1.8"
                d="M66 6C49 1 5 6 4 25S81 44 84 20Q85 5 49 6"
              />
              <path d="M15 37Q44 46 72 34" opacity=".52" />
            </svg>
          </button>
        ))}
      </div>
    </main>
  );
}
