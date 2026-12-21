import { useRef, useState, type MouseEvent } from "react";
import { Button, Checkbox, Dialog, Input, Switch } from "../lib/components";
import { Popover } from "../lib/popover";
import {
  NotificationCard,
  NotificationTransition,
} from "../lib/notification-card";
import { HandwrittenNote, SketchArrow } from "../lib/brand";
import { Chevron } from "../lib/chevron";
import { Icon } from "../Icons";
import { CodeBlock, PageIntro } from "./Foundations";
import "./layers.css";

const initialNotes = [
  {
    id: "garden",
    source: "The garden",
    title: "My summer bucket list",
    body: "Watch a meteor shower (and make a wish). Figure out which constellation I’m looking at without using an app.",
    icon: "leaf",
    time: "JUST NOW",
  },
  {
    id: "notebook",
    source: "Your notebook",
    title: "Mom’s buttermilk pancakes",
    body: "Use a bit less buttermilk if you want them fluffier. And whatever you do, don’t overmix the batter!",
    icon: "book",
    time: "2 MIN AGO",
  },
  {
    id: "sketch",
    source: "The sketchbook",
    title: "Try drawing without lifting your pen.",
    body: "Pick something on your desk and trace its outline in one continuous line.",
    icon: "pen",
    time: "5 MIN AGO",
  },
];

const code = `import { useRef, useState } from 'react';
import { Button, Dialog, NotificationCard, Popover } from '@domlee/ui';
import '@domlee/ui/styles.css';
import '@domlee/ui/fonts.css';

export function NotebookLayers() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return <>
    <Popover title="Notebook shortcuts"
      trigger={<Button variant="secondary">A closer look</Button>}>
      <p>Press ⌘ K on a Mac or Ctrl K on Windows to search the notebook.</p>
    </Popover>

    {/* Your app owns the queue and live announcements. */}
    <NotificationCard source="The garden" title="My summer bucket list"
      time="JUST NOW" count={3} surface="ink"
      actions={<Button ref={opener} onClick={() => setOpen(true)}>Open note</Button>}>
      <p>Watch a meteor shower (and make a wish).</p>
    </NotificationCard>

    {/* Keep mounted so its exit can finish. */}
    <Dialog open={open} onClose={() => setOpen(false)} returnFocusRef={opener}
      eyebrow="SAVE NOTE" surface="ink" title="Keep this note?"
      footer={<Button onClick={() => setOpen(false)}>Keep it</Button>}>
      <p>Watch a meteor shower (and make a wish).</p>
    </Dialog>
  </>;
}`;

export function LayersPage({ copy }: { copy: (text: string) => void }) {
  const [notes, setNotes] = useState(initialNotes);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous" | "dismiss">(
    "next",
  );
  const [ink, setInk] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [name, setName] = useState("Field notes");
  const [saved, setSaved] = useState("");
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const openEditor = (event: MouseEvent<HTMLButtonElement>) => {
    returnFocusRef.current = event.currentTarget;
    setEditorOpen(true);
  };
  const note = notes[index];
  const dismiss = () => {
    setDirection("dismiss");
    setNotes((items) => items.filter((_, i) => i !== index));
    setIndex((value) => Math.max(0, Math.min(value, notes.length - 2)));
  };
  return (
    <div className="layers-page">
      <PageIntro
        eyebrow="03 / DEPTH & ATTENTION"
        title="Layers of paper"
        description="Try a notification, a popover, and a folded dialog to see how much of the page each one leaves in view."
      >
        <HandwrittenNote animate={false} className="layers-intro-note">
          try dismissing one <SketchArrow direction="down-right" />
        </HandwrittenNote>
      </PageIntro>

      <section
        className="layers-hero"
        aria-labelledby="notification-study-title"
      >
        <div className="layers-hero-copy">
          <span className="eyebrow">01 / NOTIFICATIONS</span>
          <h2 id="notification-study-title">What did I miss?</h2>
          <p>
            I really like how much I can tell from a quick glance at a Pebble
            notification. Here I can read the note, see where it came from
            and decide whether I want to open it.
          </p>
          <Switch
            label="Ink header"
            checked={ink}
            onChange={(event) => setInk(event.target.checked)}
          />
          <span className="layers-hand-note">
            try the arrows <SketchArrow direction="right" />
          </span>
        </div>
        <div className="layers-stage">
          <div className="layers-stage-caption">
            <span>THE INCOMING TRAY</span>
            <span>LOCAL DEMO</span>
          </div>
          <NotificationTransition
            className="layers-incoming"
            transitionKey={note?.id ?? "empty"}
            direction={direction}
          >
            {note ? (
              <NotificationCard
                source={note.source}
                title={note.title}
                time={note.time}
                icon={<Icon name={note.icon} />}
                count={notes.length}
                surface={ink ? "ink" : "paper"}
                actions={
                  <>
                    <Button size="sm" onClick={openEditor}>
                      Open note <SketchArrow direction="up-right" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={dismiss}>
                      Dismiss note
                    </Button>
                  </>
                }
              >
                <p>{note.body}</p>
              </NotificationCard>
            ) : (
              <div className="layers-empty">
                <Icon name="leaf" size={32} />
                <h3>All caught up.</h3>
                <HandwrittenNote animate={false}>
                  that was it!
                </HandwrittenNote>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setDirection("next");
                    setNotes(initialNotes);
                    setIndex(0);
                  }}
                >
                  Refill the tray
                </Button>
              </div>
            )}
          </NotificationTransition>
          {note && (
            <div
              className="layers-queue-controls"
              role="group"
              aria-label="Notification queue"
            >
              <button
                type="button"
                aria-label="Previous notification"
                disabled={notes.length < 2}
                onClick={() => {
                  setDirection("previous");
                  setIndex(
                    (value) => (value - 1 + notes.length) % notes.length,
                  );
                }}
              >
                <Chevron direction="left" />
              </button>
              <span>
                {index + 1} <i>/</i> {notes.length}
              </span>
              <button
                type="button"
                aria-label="Next notification"
                disabled={notes.length < 2}
                onClick={() => {
                  setDirection("next");
                  setIndex((value) => (value + 1) % notes.length);
                }}
              >
                <Chevron direction="right" />
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="layers-examples">
        <section
          className="layers-example"
          aria-labelledby="popover-study-title"
        >
          <span className="eyebrow">02 / POPOVERS</span>
          <h2 id="popover-study-title">Where’s that shortcut?</h2>
          <p>
            I use a popover for things I’m likely to forget halfway through
            a task, like a keyboard shortcut.
          </p>
          <div className="layers-example-actions">
            <Popover
              title="Notebook shortcuts"
              eyebrow="A CLOSER LOOK"
              description="Search from any page in the notebook."
              trigger={
                <Button variant="secondary">
                  Open paper popover <Icon name="plus" size={15} />
                </Button>
              }
              footer={
                <span className="layers-popover-aside">
                  Esc closes this popover.
                </span>
              }
            >
              <p>
                Press ⌘ K on a Mac or Ctrl K on Windows to search for a
                component by name.
              </p>
              <Checkbox
                label="Pin these shortcuts"
                checked={pinned}
                onChange={(event) => setPinned(event.target.checked)}
              />
            </Popover>
            <span className="layers-inline-status">
              {pinned ? "Shortcuts pinned." : "Try pinning the shortcuts."}
            </span>
          </div>
        </section>
        <section
          className="layers-example"
          aria-labelledby="dialog-study-title"
        >
          <span className="eyebrow">03 / DIALOGS</span>
          <h2 id="dialog-study-title">How does the note fold?</h2>
          <p>
            It took a few tries to get the top of this modal to stop hanging
            around after I closed it. Watch the heading as the bottom of
            the note folds back up.
          </p>
          <div className="layers-example-actions">
            <Button onClick={openEditor}>
              Open layered modal <Icon name="arrow" size={15} />
            </Button>
            <span className="layers-inline-status" role="status">
              {saved}
            </span>
          </div>
        </section>
      </div>

      <Dialog
        open={editorOpen}
        returnFocusRef={returnFocusRef}
        onClose={() => setEditorOpen(false)}
        title="Where should I save this?"
        eyebrow="YOUR NOTEBOOK / SAVE NOTE"
        icon={<Icon name="book" size={23} />}
        surface={ink ? "ink" : "paper"}
        description="Choose a notebook for this note."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>
              Not now
            </Button>
            <Button
              onClick={() => {
                setSaved(`Kept in “${name || "Untitled notebook"}”.`);
                setEditorOpen(false);
              }}
            >
              Keep this note
            </Button>
          </>
        }
      >
        <div className="layers-dialog-copy">
          <HandwrittenNote animate={false}>
            {note?.title ?? "My summer bucket list"}
          </HandwrittenNote>
          <p>{note?.body ?? "Watch a meteor shower (and make a wish)."}</p>
        </div>
        <Input
          label="Notebook name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="layers-nested-help">
          <Popover
            title="Choosing a notebook name"
            eyebrow="A NOTE ABOUT NAMES"
            trigger={
              <Button size="sm" variant="ghost">
                Why give it a name?
              </Button>
            }
          >
            <p>
              I use the name I’m likely to search for later, like “Recipes”
              or “Side projects”.
            </p>
          </Popover>
        </div>
      </Dialog>

      <section
        className="layers-principles"
        aria-labelledby="layers-principles-title"
      >
        <div>
          <span className="eyebrow">DESIGN NOTES</span>
          <h2 id="layers-principles-title">What I borrowed from Pebble</h2>
          <p>
            Pebble's notification and card guidance favors information you can
            read at a glance, clear actions, and depth that explains where you
            are. Here is how those ideas fit this notebook.
          </p>
        </div>
        <div className="layers-principle-grid">
          {[
            [
              "01",
              "Let the title do its job",
              "Source and time stay compact. A strong title and useful first line carry the message.",
            ],
            [
              "02",
              "Choose the right layer",
              "Use a count for unread notes, a popover to look something up, and a dialog to finish a task.",
            ],
            [
              "03",
              "Keep the next step visible",
              "One primary action, a quieter alternative, and a reachable close. No essential instruction waits for an animation.",
            ],
            [
              "04",
              "Move once, then rest",
              "Let people close the dialog while it’s still opening. Skip the fold when reduced motion is on.",
            ],
          ].map(([number, title, description]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <p className="layers-source-note">
          References:{" "}
          <a href="https://developer.repebble.com/guides/design-and-interaction/core-experience/">
            Pebble core experience
          </a>
          ,{" "}
          <a href="https://developer.repebble.com/guides/design-and-interaction/recommended/">
            cards and action menus
          </a>
          , and{" "}
          <a href="https://developer.repebble.com/guides/user-interfaces/content-size/">
            content-aware sizing
          </a>
          . The paper folds, teal details, and handwritten asides are our own
          translation. No Pebble artwork or fonts are included.
        </p>
      </section>
      <CodeBlock code={code} copy={copy} />
    </div>
  );
}
