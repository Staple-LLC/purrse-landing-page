import { useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow } from "./Hero.tsx";

export const contact = "joel@getpurrse.com";
export type Panel = "beta" | "tour" | "lesson";

function Dialog({
  label,
  variant,
  children,
  onClose,
}: {
  label: string;
  variant: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className={variant}
      ref={ref}
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>
        <button className="close" aria-label="Close" onClick={onClose}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4L16 16M16 4L4 16" />
          </svg>
        </button>
        {children}
      </div>
    </dialog>
  );
}

function Invitation() {
  const message = encodeURIComponent(
    "Hi Purrse, I’d like to try the iPhone beta. Please send a TestFlight invitation to this email address when a spot is available.",
  );
  return (
    <>
      <img src="/assets/poses/wave.webp" alt="" width="118" height="134" />
      <h2>Try Purrse on iPhone</h2>
      <p>
        Purrse is in beta. Email us from the address you’d like to use for your
        TestFlight invitation.
      </p>
      <a
        className="pill"
        href={`mailto:${contact}?subject=Purrse%20beta%20request&body=${message}`}
      >
        Request an invite <Arrow diagonal />
      </a>
      <span>{contact}</span>
    </>
  );
}

const slides = [
  ["home", "Home and daily quests"],
  ["log", "Add an expense"],
  ["budget", "Category spending and budget limits"],
  ["save", "Savings goals"],
  ["rewards", "Daily streak rewards"],
  ["room", "Kaya’s room by day and night"],
  ["learn", "Two-minute money lessons"],
  ["cycle", "Choose a budget cycle that fits your payday"],
];

function Tour({ start }: { start: number }) {
  const [index, setIndex] = useState(start);
  const [name, description] = slides[index];
  const touch = useRef(0);
  const move = (step: number) =>
    setIndex((current) => (current + step + slides.length) % slides.length);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <div
        className="screen"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(delta) > 45) move(delta > 0 ? -1 : 1);
        }}
      >
        <img
          key={name}
          width="1206"
          height="2622"
          src={"/assets/global/" + name + ".webp"}
          alt={description}
        />
      </div>
      <div className="controls">
        <button aria-label="Previous screenshot" onClick={() => move(-1)}>
          <Arrow />
        </button>
        <output>
          {index + 1} / {slides.length}
          <span className="visually-hidden"> {description}</span>
        </output>
        <button aria-label="Next screenshot" onClick={() => move(1)}>
          <Arrow />
        </button>
      </div>
    </>
  );
}

export default function Dialogs({
  panel,
  onClose,
}: {
  panel: Panel;
  onClose: () => void;
}) {
  const [screenshots, setScreenshots] = useState(false);
  if (panel === "beta")
    return (
      <Dialog
        label="Request a Purrse beta invitation"
        variant="invite"
        onClose={onClose}
      >
        <Invitation />
      </Dialog>
    );
  if (panel === "tour" && !screenshots)
    return (
      <Dialog
        label="Purrse in 30 seconds"
        variant="launch-film"
        onClose={onClose}
      >
        <video
          aria-label="Purrse launch video"
          aria-describedby="film-description"
          src="/assets/video/purrse-launch-global.mp4?v=3"
          poster="/assets/video/kaya.jpg?v=3"
          controls
          playsInline
          autoPlay
        />
        <p id="film-description" className="visually-hidden">
          Music and sound effects. Kaya jumps as a user logs $12.50 for food,
          earns coins and buys a cat tree. Explore five maps, watch savings grow
          and earn badges. Purrse. Make money a habit.
        </p>
        <button className="film-tour" onClick={() => setScreenshots(true)}>
          Explore screenshots <Arrow />
        </button>
      </Dialog>
    );
  return (
    <Dialog label="Purrse app tour" variant="tour" onClose={onClose}>
      <Tour
        start={
          panel === "lesson" ? slides.findIndex(([id]) => id === "learn") : 0
        }
      />
    </Dialog>
  );
}
