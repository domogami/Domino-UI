import { useId, useRef, useState, useSyncExternalStore } from "react";
import * as UI from "../lib";
import {
  HeroName,
  HandwrittenNote,
  Crane,
  GardenPlant,
  SketchArrow,
  BrandBanner,
} from "../lib/brand";
import type { DrawingSpeed } from "../lib/brand";
import { Icon } from "../Icons";
import { OrigamiDemo } from "./OrigamiDemo";

function PenSizeDemo({ compact }: { compact: boolean }) {
  const [size, setSize] = useState(5);
  const control = (
    <UI.Slider
      label="Pen size"
      min={1}
      max={11}
      step={0.5}
      stepButtons={
        compact
          ? undefined
          : { decrease: "Decrease pen size", increase: "Increase pen size" }
      }
      value={size}
      formatValue={(value) => `${value} px`}
      onChange={(event) => setSize(event.currentTarget.valueAsNumber)}
    />
  );
  if (compact) return control;
  return (
    <div className="demo-stack">
      <svg
        aria-hidden="true"
        viewBox="0 0 360 64"
        width="100%"
        fill="none"
        stroke="var(--dm-accent)"
        strokeWidth={size}
        strokeLinecap="round"
      >
        <path
          d="M11 42C73 29 109 5 92 10C73 16 38 65 74 51C103 40 136 9 122 16C99 29 95 63 128 46C163 27 183 1 162 11C144 20 124 66 157 49C180 37 214 10 200 18C184 27 179 56 203 44S242 10 236 22C224 44 217 51 252 40Q306 24 349 29"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {control}
    </div>
  );
}

function TaskCheckboxDemo({ compact = false }: { compact?: boolean }) {
  const [completed, setCompleted] = useState([false, true, false]);
  const tasks = [
    "Watch a meteor shower",
    "Go to the movies",
    "Figure out which constellation I’m looking at (without pulling out my phone)",
  ];
  return (
    <div className="task-checkbox-demo demo-stack">
      <fieldset>
        <legend>My summer bucket list</legend>
        {tasks.slice(0, compact ? 2 : 3).map((label, index) => (
          <UI.TaskCheckbox
            key={label}
            label={label}
            checked={completed[index]}
            onChange={(event) =>
              setCompleted((values) =>
                values.map((value, i) =>
                  i === index ? event.target.checked : value,
                ),
              )
            }
            description={
              !compact && index === 0
                ? "(and make a wish)"
                : undefined
            }
          />
        ))}
      </fieldset>
      {!compact && (
        <>
          <div className="demo-row">
            <UI.Button
              variant="secondary"
              size="sm"
              onClick={() => setCompleted([false, false, false])}
            >
              Clear checks
            </UI.Button>
            <span className="hand-small" role="status">
              {completed.filter(Boolean).length} of 3 done.
            </span>
          </div>
          <small className="task-checkbox-demo__source">
            From my{" "}
            <a className="text-link" href="https://domogami.github.io/my-experiences/summer-2026-bucket-list">
              summer bucket list
            </a>{" "}
            · 220ms check · 280ms strike
          </small>
        </>
      )}
    </div>
  );
}

function PaperDemo({ compact }: { compact: boolean }) {
  const [ruleAlign, setRuleAlign] = useState<"between" | "baseline">("between");
  const [padding, setPadding] = useState<"sm" | "md" | "lg">("md");
  return (
    <div className={`paper-demo ${compact ? "paper-demo--compact" : ""}`}>
      <UI.Paper
        pattern="lined"
        padding={compact ? "sm" : padding}
        ruleAlign={ruleAlign}
      >
        <h3>A place to begin</h3>
        <p>One thought, then another.</p>
        {!compact && (
          <p>The ruled lines stay clear of the letters, even when the text wraps.</p>
        )}
      </UI.Paper>
      {!compact && (
        <div className="paper-demo__controls">
          <UI.Select
            label="Rule placement"
            value={ruleAlign}
            onChange={(event) =>
              setRuleAlign(event.target.value as "between" | "baseline")
            }
          >
            <option value="between">Between lines</option>
            <option value="baseline">Writing guide</option>
          </UI.Select>
          <UI.Select
            label="Paper padding"
            value={padding}
            onChange={(event) =>
              setPadding(event.target.value as "sm" | "md" | "lg")
            }
          >
            <option value="sm">Small</option>
            <option value="md">Medium</option>
            <option value="lg">Large</option>
          </UI.Select>
        </div>
      )}
    </div>
  );
}

function WaveformDemo({ compact, quiet }: { compact: boolean; quiet: boolean }) {
  const [playing, setPlaying] = useState(false);
  const exampleSamples = [.04, .11, .28, .18, .63, .89, .36, .14, .43, .72, .27, .11, .38, .81, .54, .23, .06];
  const surface = { minWidth: 0, padding: 20, background: "var(--dm-paper)", border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)" };
  return <div className="waveform-demo demo-stack" style={{ minWidth: 0, width: "100%" }}>
    <div style={surface}>
      <div className="demo-row" style={{ justifyContent: "space-between" }}><span className="hand-small">A line in motion.</span><UI.Badge>{playing ? "Moving" : "Still"}</UI.Badge></div>
      <UI.Waveform playing={playing} quiet={quiet} height={48} data-example="original"/>
      <UI.Button variant="secondary" size="sm" aria-label="Toggle waveform motion" aria-pressed={playing} onClick={() => setPlaying(value => !value)}>{playing ? "Pause the ink" : "Move the ink"}</UI.Button>
    </div>
    {!compact && <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 16 }}>
        <div data-theme="light" style={surface}><p className="small-muted">Light · supplied example samples</p><UI.Waveform playing={playing} quiet={quiet} samples={exampleSamples} decorative={false} label="Illustrative amplitude envelope" data-example="samples-light"/></div>
        <div data-theme="dark" style={surface}><p className="small-muted">Dark · the same samples</p><UI.Waveform playing={playing} quiet={quiet} samples={exampleSamples} decorative={false} label="Illustrative amplitude envelope" data-example="samples-dark"/></div>
      </div>
      <div style={surface}><p className="small-muted">Quiet · finished ink</p><UI.Waveform playing quiet data-example="quiet"/></div>
      <p className="small-muted">The default is a decorative drawing. Supplied samples come from the caller; this component never loads or analyzes audio.</p>
    </>}
  </div>;
}

function PhotoSkeletonDemo({ compact, quiet }: { compact: boolean; quiet: boolean }) {
  return <div className="photo-skeleton-demo demo-stack" style={{ minWidth: 0, width: "100%" }}>
    <div role="region" aria-label="Loading photographs" aria-busy="true" style={{ minWidth: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 20 }}>
        <div data-theme="light" style={{ minWidth: 0, padding: 16, background: "var(--dm-paper)", color: "var(--dm-muted)", border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)" }}>
          <UI.PhotoSkeleton aspectRatio={4 / 3} quiet={quiet} data-example="landscape"/>
          {!compact && <p className="small-muted" style={{ margin: "10px 0 0" }}>Light · landscape</p>}
        </div>
        {!compact && <div data-theme="dark" style={{ minWidth: 0, padding: 16, background: "var(--dm-paper)", color: "var(--dm-muted)", border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)" }}>
          <UI.PhotoSkeleton aspectRatio={3 / 4} quiet={quiet} data-example="portrait"/>
          <p className="small-muted" style={{ margin: "10px 0 0" }}>Dark · portrait</p>
        </div>}
      </div>
    </div>
    {!compact && <span role="status" className="small-muted">Loading photographs…</span>}
  </div>;
}

function VideoSkeletonDemo({ compact, quiet }: { compact: boolean; quiet: boolean }) {
  return <div className="video-skeleton-demo demo-stack" style={{ minWidth: 0, width: "100%" }}>
    <div role="region" aria-label="Loading videos" aria-busy="true" style={{ minWidth: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 20 }}>
        <div data-theme="light" style={{ minWidth: 0, padding: 16, background: "var(--dm-paper)", color: "var(--dm-muted)", border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)" }}>
          <UI.VideoSkeleton aspectRatio={16 / 9} quiet={quiet} data-example="landscape"/>
          {!compact && <p className="small-muted" style={{ margin: "10px 0 0" }}>Light · landscape</p>}
        </div>
        {!compact && <div data-theme="dark" style={{ minWidth: 0, padding: 16, background: "var(--dm-paper)", color: "var(--dm-muted)", border: "1px solid var(--dm-border)", borderRadius: "var(--dm-radius)" }}>
          <UI.VideoSkeleton aspectRatio={9 / 16} quiet={quiet} data-example="portrait"/>
          <p className="small-muted" style={{ margin: "10px 0 0" }}>Dark · portrait</p>
        </div>}
      </div>
    </div>
    {!compact && <span role="status" className="small-muted">Loading videos…</span>}
  </div>;
}

function NavTrailDemo({ quiet }: { quiet: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState("notes");
  return (
    <nav
      ref={nav}
      className="dm-nav-trail-host nav-trail-demo"
      aria-label="Try the moving notebook selection"
    >
      <UI.NavTrail containerRef={nav} activeKey={selected} quiet={quiet} />
      {(
        [
          ["notes", "Notes worth keeping", "book"],
          ["ideas", "Ideas to try", "pen"],
          ["kept", "Made & loved", "heart"],
        ] as const
      ).map(([id, label, icon]) => (
        <button
          key={id}
          type="button"
          data-nav-icon={icon}
          aria-current={selected === id ? "page" : undefined}
          onClick={() => setSelected(id)}
        >
          <Icon name={icon} size={18} className="dm-nav-icon" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function RibbonBannerDemo({
  compact,
  quiet,
  speed,
}: {
  compact: boolean;
  quiet: boolean;
  speed: DrawingSpeed;
}) {
  const [tone, setTone] = useState<"accent" | "sage" | "peach" | "ink">(
    "accent",
  );
  const reduced = useSyncExternalStore(
    subscribeDemoMotion,
    readDemoMotion,
    demoMotionOnServer,
  );
  const [custom, setCustom] = useState(false);
  const [replay, setReplay] = useState(0);
  const [colors, setColors] = useState({
    face: "#fbf9f1",
    reverse: "#bfd0c4",
    ink: "#0e7c79",
    outline: "#272d30",
  });
  return (
    <div className="ribbon-banner-demo demo-stack">
      <div className="journal-art-demo journal-art-demo--ribbon">
        <UI.RibbonBanner
          lines={["Paper & patience", "Open questions", "Room to grow"]}
          tone={tone}
          colors={custom ? colors : undefined}
          animate={!quiet}
          quiet={quiet}
          speed={speed}
          replayKey={replay}
          replayOnClick={!compact}
        />
      </div>
      {!compact && (
        <div className="ribbon-banner-demo__controls">
          <div className="demo-row">
            <UI.Button
              variant="secondary"
              size="sm"
              disabled={quiet || reduced}
              icon={<Icon name="replay" size={15} />}
              onClick={() => setReplay((value) => value + 1)}
            >
              Replay ribbon
            </UI.Button>
            <UI.Select
              label="Ribbon palette"
              value={tone}
              disabled={custom}
              onChange={(event) => setTone(event.target.value as typeof tone)}
            >
              <option value="accent">Teal & paper</option>
              <option value="sage">Sage</option>
              <option value="peach">Peach</option>
              <option value="ink">Ink</option>
            </UI.Select>
          </div>
          <UI.Switch
            label="Use custom ribbon colors"
            checked={custom}
            onChange={(event) => setCustom(event.target.checked)}
          />
          {custom && (
            <div className="ribbon-banner-demo__colors">
              {(
                [
                  ["face", "Paper"],
                  ["reverse", "Folds"],
                  ["ink", "Text"],
                  ["outline", "Outline"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <input
                    type="color"
                    aria-label={`Ribbon ${label.toLowerCase()} color`}
                    value={colors[key]}
                    onChange={(event) =>
                      setColors((value) => ({
                        ...value,
                        [key]: event.target.value,
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const timelineMilestones: readonly UI.TimelineItem[] = [
  {
    id: "begin",
    meta: "01 / BEGIN",
    title: "A small idea",
    description: "Write down the thing you keep thinking about.",
  },
  {
    id: "grow",
    meta: "02 / GROW",
    title: "The first draft",
    description: "Keep the pieces that feel useful.",
  },
  {
    id: "keep",
    meta: "03 / KEEP",
    title: "Something worth sharing",
    description: (
      <>
        Put the draft to work.{" "}
        <a className="timeline-demo__link" href="#getting-started">
          Try it in a project.
        </a>
      </>
    ),
  },
];
const demoMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeDemoMotion(update: () => void) {
  const media = window.matchMedia(demoMotionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const readDemoMotion = () => window.matchMedia(demoMotionQuery).matches;
const demoMotionOnServer = () => true;

function TimelineDemo({
  compact,
  quiet,
}: {
  compact: boolean;
  quiet: boolean;
}) {
  const [replay, setReplay] = useState(0);
  const [still, setStill] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeDemoMotion,
    readDemoMotion,
    demoMotionOnServer,
  );
  return (
    <div className={`timeline-demo ${compact ? "timeline-demo--compact" : ""}`}>
      <UI.Timeline
        label="An illustrative creative process"
        items={compact ? timelineMilestones.slice(0, 2) : timelineMilestones}
        animate={!compact}
        quiet={quiet || still || compact}
        replayKey={replay}
      />
      {!compact && (
        <div className="timeline-demo__actions">
          <UI.Button
            size="sm"
            variant="secondary"
            disabled={quiet || still || reduced}
            onClick={() => setReplay((value) => value + 1)}
          >
            <Icon name="replay" size={15} />
            Replay timeline
          </UI.Button>
          <UI.Switch
            label="Quiet timeline motion"
            checked={still}
            onChange={(event) => setStill(event.target.checked)}
          />
        </div>
      )}
    </div>
  );
}

function PolaroidStackDemo({
  compact,
  quiet,
}: {
  compact: boolean;
  quiet: boolean;
}) {
  const [extraPrint, setExtraPrint] = useState(false);
  const [still, setStill] = useState(false);
  const [reset, setReset] = useState(0);
  const photos: UI.PolaroidPhoto[] = [
    {
      id: "snap75-top",
      src: `${import.meta.env.BASE_URL}images/snap75-top.jpg`,
      alt: "SNAP-75 split keyboard from above, with colorful keycaps and two screens",
      caption: "the view from above.",
    },
    {
      id: "snap75-desk",
      src: `${import.meta.env.BASE_URL}images/snap75-desk.jpg`,
      alt: "Hand-soldered SNAP-75 keyboard on a desk",
      caption: "the first one I ever soldered.",
    },
    ...(extraPrint
      ? [
          {
            id: "notebook-print",
            src: `${import.meta.env.BASE_URL}social-cover.png`,
            alt: "An illustrated cover of the Domino UI component notebook",
            caption: "a notebook of good pieces.",
          },
        ]
      : []),
  ];
  return (
    <div className={`polaroid-demo ${compact ? "polaroid-demo--compact" : ""}`}>
      <UI.PolaroidStack
        key={reset}
        label="SNAP-75 keyboard build photos"
        photos={photos}
        quiet={quiet || still || compact}
      />
      {!compact && (
        <>
          <p className="polaroid-demo__hint">
            Swipe sideways to see the next photo. Swipe up to keep scrolling.
          </p>
          <div className="polaroid-demo__actions">
            <UI.Button
              size="sm"
              variant="secondary"
              disabled={extraPrint}
              onClick={() => setExtraPrint(true)}
            >
              {extraPrint ? "Sample print added" : "Add a sample print"}
            </UI.Button>
            <UI.Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setExtraPrint(false);
                setReset((value) => value + 1);
              }}
            >
              Reset photo stack
            </UI.Button>
            <UI.Switch
              label="Quiet stack motion"
              checked={still}
              onChange={(event) => setStill(event.target.checked)}
            />
          </div>
        </>
      )}
    </div>
  );
}

export function Demo({
  id,
  compact = false,
  quiet = false,
  speed = 1,
}: {
  id: string;
  compact?: boolean;
  quiet?: boolean;
  speed?: DrawingSpeed;
}) {
  const [open, setOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState(true);
  const [page, setPage] = useState(2);
  const [petals, setPetals] = useState(3);
  const [saved, setSaved] = useState(false);
  const menuPanelId = useId();
  const dialogTriggerRef = useRef<HTMLButtonElement>(null);
  const notice = () => setSaved((v) => !v);
  switch (id) {
    case "chevron":
      return (
        <div className="demo-row">
          {(["down", "up", "right", "left"] as const).map((direction) => (
            <span
              key={direction}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: 12,
              }}
            >
              <UI.Chevron direction={direction} size={20} />
              {!compact && direction}
            </span>
          ))}
        </div>
      );
    case "button":
      return (
        <div className="demo-row">
          <UI.Button size={compact ? "sm" : "md"} onClick={notice}>
            {saved ? "Thought planted ✓" : "Plant an idea"}
            {!compact && <Icon name="arrow" size={15} />}
          </UI.Button>
          <UI.Button
            size={compact ? "sm" : "md"}
            variant="secondary"
            onClick={notice}
          >
            Keep exploring
          </UI.Button>
          {!compact && (
            <>
              <UI.Button variant="ghost" onClick={notice}>
                Maybe later
              </UI.Button>
              <UI.Button disabled>A quiet moment</UI.Button>
              <UI.Button loading>Saving</UI.Button>
              <UI.Button variant="danger" onClick={notice}>
                Remove note
              </UI.Button>
            </>
          )}
        </div>
      );
    case "icon-button":
      return (
        <div className="demo-row">
          <UI.IconButton
            label={saved ? "Unsave note" : "Save note"}
            aria-pressed={saved}
            onClick={notice}
          >
            <Icon name={saved ? "check" : "heart"} />
          </UI.IconButton>
          <UI.IconButton
            label="More about this note"
            variant="secondary"
            onClick={notice}
          >
            <Icon name="info" />
          </UI.IconButton>
          <UI.IconButton
            label="Explore the garden"
            variant="ghost"
            onClick={notice}
          >
            <Icon name="leaf" />
          </UI.IconButton>
        </div>
      );
    case "dropdown-menu":
      return (
        <div className="demo-stack">
          <UI.DropdownMenu
            label="Note actions"
            items={[
              {
                id: "save",
                label: saved ? "Remove bookmark" : "Bookmark note",
                onSelect: notice,
              },
              {
                id: "copy",
                label: "Copy a thought",
                onSelect: () => {
                  void navigator.clipboard?.writeText(
                    "Watch a meteor shower.",
                  );
                  setSaved(true);
                },
              },
              {
                id: "archive",
                label: "Archive note",
                separatorBefore: true,
                onSelect: notice,
              },
            ]}
          />
          {saved && <small role="status">Done.</small>}
        </div>
      );
    case "input":
      return (
        <div className="demo-stack">
          <UI.Input
            label="Notebook title"
            placeholder="My summer bucket list"
            hint={compact ? undefined : "Use a name you’ll remember when you search."}
          />
          {!compact && (
            <>
              <UI.Input
                label="Note title"
                error="Add a title before saving."
                placeholder="Your title"
              />
              <UI.Input
                label="A quiet field"
                disabled
                value="On pause"
                readOnly
              />
            </>
          )}
        </div>
      );
    case "textarea":
      return (
        <UI.Textarea
          label="A note to future me"
          placeholder="Start anywhere…"
          rows={compact ? 2 : 4}
          hint={compact ? undefined : "There is no perfect first sentence."}
        />
      );
    case "select":
      return (
        <UI.Select label="Keep it in" defaultValue="garden">
          <option value="garden">Digital garden</option>
          <option value="ideas">Loose ideas</option>
          <option value="journal">Daily journal</option>
        </UI.Select>
      );
    case "checkbox":
      return (
        <div className="demo-stack">
          <UI.Checkbox label="Leave room for curiosity" defaultChecked />
          <UI.Checkbox label="Try a different layout" />
          {!compact && (
            <>
              <UI.Checkbox label="A thought for another day" disabled />
              <a className="text-link" href="#component/task-checkbox">
                Add the garden’s task strike <Icon name="arrow" size={14} />
              </a>
            </>
          )}
        </div>
      );
    case "task-checkbox":
      return <TaskCheckboxDemo compact={compact} />;
    case "radio-group":
      return (
        <UI.RadioGroup
          label="Reading pace"
          quiet={quiet}
          defaultValue="slow"
          options={[
            { value: "slow", label: "Slow & steady" },
            { value: "quick", label: "Just a quick look" },
            { value: "later", label: "Save it for later" },
          ]}
        />
      );
    case "switch":
      return (
        <div className="demo-stack">
          <UI.Switch label="Quiet motion" />
          <UI.Switch label="Keep my place" defaultChecked />
          {!compact && <UI.Switch label="A setting for later" disabled />}
        </div>
      );
    case "slider":
      return <PenSizeDemo compact={compact} />;
    case "badge":
      return (
        <div className="demo-row">
          <UI.Badge tone="sage" dot>
            Growing
          </UI.Badge>
          <UI.Badge tone="peach">In the works</UI.Badge>
          <UI.Badge tone="lavender">An idea</UI.Badge>
          <UI.Badge tone="blue">For later</UI.Badge>
          {!compact && <UI.Badge>A small note</UI.Badge>}
        </div>
      );
    case "avatar":
      return (
        <div className="demo-row">
          <UI.Avatar name="Dom Lee" size="lg" />
          <UI.Avatar name="Alex Rivera" tone="peach" />
          <UI.Avatar name="Sam Park" tone="lavender" size="sm" />
        </div>
      );
    case "avatar-group":
      return (
        <UI.AvatarGroup label="Illustrative notebook collaborators">
          <UI.Avatar name="Dom Lee" />
          <UI.Avatar name="Alex Rivera" tone="peach" />
          <UI.Avatar name="Sam Park" tone="lavender" />
          <UI.Avatar name="Jamie Chen" tone="blue" />
        </UI.AvatarGroup>
      );
    case "card":
      return (
        <UI.Card
          eyebrow="FROM THE NOTEBOOK"
          title="Mom’s buttermilk pancakes"
          description="My recipe notes"
        >
          {!compact && (
            <>
              <p>
                Use a bit less buttermilk if you want them fluffier. And whatever you do, don’t overmix the batter!
              </p>
              <UI.Button size="sm" variant="secondary" onClick={notice}>
                {saved ? "Saved ✓" : "Save note"}
              </UI.Button>
            </>
          )}
        </UI.Card>
      );
    case "table":
      return (
        <UI.Table
          caption="Illustrative notebook inventory"
          columns={[
            {
              key: "name",
              header: "Notebook",
              render: (row: { name: string; status: string }) => row.name,
            },
            {
              key: "status",
              header: "Status",
              render: (row: { name: string; status: string }) => (
                <UI.Badge tone="sage">{row.status}</UI.Badge>
              ),
            },
          ]}
          data={[
            { name: "Digital garden", status: "Growing" },
            { name: "Loose ideas", status: "Taking root" },
          ]}
        />
      );
    case "kbd":
      return (
        <div className="demo-row">
          <UI.Kbd>⌘</UI.Kbd>
          <UI.Kbd>K</UI.Kbd>
          <span className="small-muted">to find a component</span>
        </div>
      );
    case "divider":
      return (
        <div className="demo-stack">
          <UI.Divider />
          <UI.Divider variant="dotted" />
          {!compact && <UI.Divider label="a fresh page" />}
        </div>
      );
    case "tooltip":
      return (
        <div className="demo-row">
          <UI.Tooltip content="Keep this thought for later">
            <UI.IconButton
              label="Bookmark this note"
              variant="secondary"
              onClick={notice}
            >
              <Icon name={saved ? "check" : "book"} />
            </UI.IconButton>
          </UI.Tooltip>
          <span className="small-muted">Hover or focus the bookmark</span>
        </div>
      );
    case "callout":
      return (
        <div className="demo-stack">
          <UI.Callout title="Room to grow" tone="success">
            Start small. Keep what feels useful.
          </UI.Callout>
          {!compact && (
            <>
              <UI.Callout title="Paper and ink" tone="info">
                The ink color follows your theme.
              </UI.Callout>
              <UI.Callout title="A gentle reminder" tone="warning">
                Give your work a title before you leave.
              </UI.Callout>
              <UI.Callout title="That thought needs a name" tone="danger">
                Add a title and try saving again.
              </UI.Callout>
            </>
          )}
        </div>
      );
    case "progress":
      return (
        <div className="demo-stack">
          <UI.Progress label="A page taking shape" value={64} />
          {!compact && (
            <>
              <UI.Progress label="Just beginning" value={8} />
              <UI.Progress label="Reading progress" value={100} />
            </>
          )}
        </div>
      );
    case "spinner":
      return (
        <div className="demo-row">
          <UI.Spinner label="Finding your notes" />
          <span>Finding your notes…</span>
        </div>
      );
    case "skeleton":
      return (
        <div className="demo-stack">
          <div
            role="region"
            aria-label="Loading a journal entry"
            aria-busy="true"
            className="demo-stack"
          >
            {!compact && (
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <UI.Skeleton circle width={42} height={42} />
                <div className="demo-stack" style={{ flex: 1, gap: 5 }}>
                  <UI.Skeleton width="60%" height={20} />
                  <UI.Skeleton width="35%" height={12} />
                </div>
              </div>
            )}
            <UI.Skeleton width="92%" height={18} />
            <UI.Skeleton width="100%" height={18} />
            <UI.Skeleton width="76%" height={18} />
          </div>
          {!compact && (
            <>
              <span role="status" className="small-muted">
                A page taking shape…
              </span>
              <div
                className="demo-row"
                style={{ justifyContent: "flex-start" }}
              >
                <UI.Skeleton variant="block" width={58} height={38} />
                <span className="small-muted">
                  Block variant for solid areas
                </span>
              </div>
            </>
          )}
        </div>
      );
    case "photo-skeleton":
      return <PhotoSkeletonDemo compact={compact} quiet={quiet}/>;
    case "video-skeleton":
      return <VideoSkeletonDemo compact={compact} quiet={quiet}/>;
    case "waveform":
      return <WaveformDemo compact={compact} quiet={quiet}/>;
    case "empty-state":
      return (
        <UI.EmptyState
          icon={<Icon name="pen" size={28} />}
          title="A fresh page"
          description="No notes yet. Write your first entry here."
          action={
            !compact && (
              <UI.Button onClick={notice}>
                {saved ? "Note created ✓" : "Write a note"}
              </UI.Button>
            )
          }
        />
      );
    case "notification-card":
      return (
        <UI.NotificationCard
          source="The garden"
          title="My summer bucket list"
          time={compact ? undefined : "JUST NOW"}
          count={3}
          surface="ink"
          icon={<Icon name="leaf" />}
          actions={
            !compact && (
              <UI.Button size="sm" onClick={notice}>
                {saved ? "Saved ✓" : "Save note"}
              </UI.Button>
            )
          }
        >
          <p>Watch a meteor shower (and make a wish). Figure out which constellation I’m looking at without using an app.</p>
        </UI.NotificationCard>
      );
    case "popover":
      return (
        <UI.Popover
          title="Notebook shortcuts"
          description="Keep these shortcuts in your notes."
          trigger={
            <UI.Button variant="secondary">
              A closer look <Icon name="plus" size={15} />
            </UI.Button>
          }
          footer={
            <span className="hand-small">Esc closes this popover.</span>
          }
        >
          <p>Press ⌘ K on a Mac or Ctrl K on Windows to search the notebook.</p>
          <UI.Checkbox
            label="Pin these shortcuts"
            checked={saved}
            onChange={(event) => setSaved(event.target.checked)}
          />
        </UI.Popover>
      );
    case "toast":
      return toast ? (
        <UI.Toast
          eyebrow="Your notebook"
          title="Note saved."
          description={compact ? undefined : "You’ll find it in Field notes."}
          onDismiss={() => setToast(false)}
        />
      ) : (
        <UI.Button variant="secondary" onClick={() => setToast(true)}>
          Show notification
        </UI.Button>
      );
    case "dialog":
      return (
        <>
          <UI.Button
            ref={dialogTriggerRef}
            variant="secondary"
            onClick={() => setOpen(true)}
          >
            Open dialog
            <Icon name="external" size={15} />
          </UI.Button>
          <UI.Dialog
            open={open}
            returnFocusRef={dialogTriggerRef}
            onClose={() => setOpen(false)}
            title="Save this note?"
            eyebrow="YOUR NOTEBOOK / SAVE NOTE"
            icon={<Icon name="book" />}
            surface="ink"
            description="Choose a title so you can find this note later."
            footer={
              <>
                <UI.Button variant="ghost" onClick={() => setOpen(false)}>
                  Maybe later
                </UI.Button>
                <UI.Button
                  onClick={() => {
                    setOpen(false);
                    setSaved(true);
                  }}
                >
                  Save note
                </UI.Button>
              </>
            }
          >
            <UI.Input
              label="Note title"
              defaultValue="My summer bucket list"
            />
          </UI.Dialog>
          {saved && (
            <small role="status">Note saved for this demo.</small>
          )}
        </>
      );
    case "drawer":
      return (
        <>
          <UI.Button
            ref={dialogTriggerRef}
            variant="secondary"
            onClick={() => setDrawer(true)}
          >
            Look in the margins
            <Icon name="arrow" size={15} />
          </UI.Button>
          <UI.Drawer
            open={drawer}
            returnFocusRef={dialogTriggerRef}
            onClose={() => setDrawer(false)}
            title="In the margins"
            description="Notes and reminders for this page."
          >
            <UI.JournalList
              items={[
                { id: "a", type: "note", content: "The meteor shower is this weekend." },
                {
                  id: "b",
                  type: "task",
                  content: "Find a spot away from the city lights.",
                },
              ]}
            />
            <UI.Textarea
              label="Notes"
              placeholder="Where should we watch from?"
            />
          </UI.Drawer>
        </>
      );
    case "nav-trail":
      return <NavTrailDemo quiet={quiet} />;
    case "menu-toggle":
      return (
        <div className="demo-stack">
          <div className="demo-row">
            <UI.MenuToggle
              open={open}
              aria-controls={menuPanelId}
              openLabel="Open example navigation"
              closeLabel="Close example navigation"
              onClick={() => setOpen((value) => !value)}
            />
            <span>
              {open ? "A few places to go." : "Open the notebook index."}
            </span>
          </div>
          <nav
            id={menuPanelId}
            hidden={!open}
            aria-label="Example notebook navigation"
            className={open ? "demo-stack" : undefined}
          >
            <a href="#overview">Notebook overview</a>
            <a href="#components">All components</a>
            <a href="#motion">Motion & identity</a>
          </nav>
          {!compact && (
            <small className="small-muted">
              The same three strokes move in both directions. Try changing your
              mind midway through.
            </small>
          )}
        </div>
      );
    case "tabs":
      return (
        <UI.Tabs
          label="Notebook views"
          items={[
            {
              id: "notes",
              label: "Notes",
              content: (
                <p>I keep switching between my editor and my notes.</p>
              ),
            },
            {
              id: "ideas",
              label: "Ideas",
              content: <p>What if I gave Obsidian its own keyboard shortcut?</p>,
            },
            {
              id: "saved",
              label: "For later",
              content: (
                <p>Add the shortcut to my dotfiles so I have it on my next Mac.</p>
              ),
            },
          ]}
        />
      );
    case "accordion":
      return (
        <UI.Accordion
          items={[
            {
              id: "start",
              title: "Where do I start?",
              content:
                "Start with one task. For a notebook entry, pair a text field with a Save button.",
            },
            {
              id: "grow",
              title: "What if it grows?",
              content:
                "Reuse the same colors and spacing as you add fields, actions, or a second page.",
            },
          ]}
        />
      );
    case "breadcrumbs":
      return (
        <UI.Breadcrumbs
          items={[
            { label: "Notebook", href: "#overview" },
            { label: "Components", href: "#components" },
            { label: "A small idea" },
          ]}
        />
      );
    case "pagination":
      return (
        <UI.Pagination page={page} totalPages={5} onPageChange={setPage} />
      );
    case "theme-toggle":
      return (
        <div className="demo-stack">
          <UI.ThemeToggle />
          <small className="small-muted">
            This changes the whole notebook. Hybrid is the default.
          </small>
        </div>
      );
    case "banner":
      return (
        <div className="demo-stack">
          <UI.Banner tone="accent" variant="notched">
            THINGS TAKING ROOT
          </UI.Banner>
          {!compact && (
            <>
              <UI.Banner tone="sage" variant="folded">
                A few folds, a few ideas.
              </UI.Banner>
              <UI.Banner tone="ink">In the margins</UI.Banner>
            </>
          )}
        </div>
      );
    case "paper":
      return <PaperDemo compact={compact} />;
    case "sticky-note":
      return (
        <UI.StickyNote tone="sage">
          <span className="hand-text">
            Pack a pen
            <br />and a spare
            <br />
            cartridge.
          </span>
        </UI.StickyNote>
      );
    case "journal-list":
      return (
        <UI.JournalList
          label="Today’s notebook"
          items={[
            { id: "task", type: "task", content: "Plant a small idea" },
            { id: "done", type: "completed", content: "Clear the desk" },
            { id: "note", type: "note", content: "Leave room to grow" },
            ...(!compact
              ? [
                  {
                    id: "event",
                    type: "event" as const,
                    content: "Lunch at noon",
                  },
                  {
                    id: "migrated",
                    type: "migrated" as const,
                    content: "Carry a thought forward",
                  },
                ]
              : []),
          ]}
        />
      );
    case "hero-name":
      return (
        <div className="name-demo">
          <HeroName animate={!quiet} quiet={quiet} speed={speed} />
        </div>
      );
    case "triple-banner":
      return <RibbonBannerDemo compact={compact} quiet={quiet} speed={speed} />;
    case "bookmark-drawing":
      return (
        <div className="journal-art-demo journal-art-demo--bookmarks">
          {(["notched", "pointed"] as const)
            .slice(0, compact ? 1 : 2)
            .map((variant) => (
              <UI.BookmarkDrawing
                key={variant}
                variant={variant}
                label={
                  variant === "notched"
                    ? "A V-cut bookmark"
                    : "A pointed bookmark"
                }
                animate={!quiet}
                quiet={quiet}
                speed={speed}
                replayOnClick={!compact}
              />
            ))}
        </div>
      );
    case "notebook-sketch":
      return (
        <div className="sketchbook-component-demo">
          {(
            [
              "notebook",
              "flight",
              "garden",
              "camera",
              "keyboard",
              "compass",
            ] as const
          )
            .slice(0, compact ? 1 : 6)
            .map((variant, index) => (
              <figure key={variant}>
                <UI.NotebookSketch
                  variant={variant}
                  quiet={quiet}
                  speed={speed}
                  interactive={!compact}
                  replayOnClick={!compact}
                  label={
                    [
                      "An open bullet journal and pen",
                      "A folded paper plane with a looping trail",
                      "A seedling growing from notebook pages",
                      "A camera beside two instant photos",
                      "A mechanical keyboard with a curly cable and a few teal keys",
                      "An open compass resting on a folded map with a wandering trail",
                    ][index]
                  }
                />
                {!compact && (
                  <figcaption>
                    {
                      [
                        "a page for today",
                        "take the scenic route",
                        "small thoughts grow here",
                        "keep this one",
                        "one thought at a time",
                        "leave room for a detour",
                      ][index]
                    }
                  </figcaption>
                )}
              </figure>
            ))}
        </div>
      );
    case "hairline-sketch":
      return (
        <div className="sketchbook-component-demo">
          {(["riffle", "branches", "loupe"] as const)
            .slice(0, compact ? 1 : 3)
            .map((variant, index) => (
              <figure key={variant}>
                <UI.HairlineSketch
                  variant={variant}
                  quiet={quiet || compact}
                  replayOnClick={!compact}
                />
                {!compact && (
                  <figcaption>
                    {
                      [
                        "notes to shuffle",
                        "follow a thread",
                        "look closer",
                      ][index]
                    }
                  </figcaption>
                )}
              </figure>
            ))}
        </div>
      );
    case "handwritten-note":
      return (
        <HandwrittenNote>
          start in the margin <SketchArrow direction="down-right" />
        </HandwrittenNote>
      );
    case "origami":
      return compact ? (
        <div className="demo-row">
          <UI.Origami model="rose" size={92} />
          <UI.Origami model="crane" size={98} />
        </div>
      ) : (
        <OrigamiDemo />
      );
    case "crane":
      return compact ? (
        <Crane style={{ maxWidth: 180 }} />
      ) : (
        <Crane
          label="origami crane"
          animate
          replayOnClick
          quiet={quiet}
          speed={speed}
        />
      );
    case "garden-plant":
      return <GardenPlant className="plant-demo" />;
    case "sketch-arrow":
      return (
        <div className="demo-row sketch-demo">
          <SketchArrow direction="up-right" />
          <SketchArrow direction="right" />
          <SketchArrow direction="down-right" />
          <SketchArrow direction="undo" />
          <SketchArrow direction="refresh" />
        </div>
      );
    case "brand-banner":
      return (
        <BrandBanner animate={!quiet} quiet={quiet} speed={speed} folded>
          Paper, patience & curiosity
        </BrandBanner>
      );
    case "annotation":
      return (
        <UI.Annotation
          title="a thought in the margin"
          arrow="right"
          collapsible={!compact}
          defaultOpen
        >
          <p>Keep the things that make you curious.</p>
        </UI.Annotation>
      );
    case "timeline":
      return <TimelineDemo compact={compact} quiet={quiet} />;
    case "polaroid-stack":
      return <PolaroidStackDemo compact={compact} quiet={quiet} />;
    case "flower-progress":
      return (
        <div className="demo-stack">
          <UI.FlowerProgress value={petals} label="Ideas taking root" />
          {!compact && (
            <UI.Button
              variant="secondary"
              onClick={() => setPetals((v) => (v + 1) % 6)}
            >
              Find another petal
            </UI.Button>
          )}
        </div>
      );
    case "touch-feedback-setting":
      return compact ? (
        <UI.TouchFeedbackSetting compact />
      ) : (
        <div className="demo-stack">
          <UI.TouchFeedbackSetting />
          <UI.Button data-haptic="selection" onClick={notice}>
            {saved ? "A page, chosen ✓" : "Choose a page"}
          </UI.Button>
          <a className="text-link" href="#haptics">
            Safari instructions & feedback patterns
          </a>
        </div>
      );
    case "ink-switch":
      return (
        <label className="demo-row">
          <span>Gentle reminders</span>
          <UI.InkSwitch defaultChecked />
        </label>
      );
    default:
      return <UI.EmptyState title="No preview available" />;
  }
}
