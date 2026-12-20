import { StrictMode, useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const storeUrl = "https://apps.apple.com/app/id6842892472";
const slides = [
  ["home", "Home and daily quests"],
  ["log", "Add an expense"],
  ["budget", "Monthly budget by category"],
  ["save", "Savings goals"],
  ["rewards", "Daily streak rewards"],
  ["room", "Kaya’s room by day and night"],
  ["learn", "Two-minute money lessons"],
];
function Header() {
  return (
    <header>
      <a className="brand" href="./">
        <img src="/assets/face.webp" alt="" />
        Purrse
      </a>
      <nav>
        <a href="#features">Features</a>
        <a href="#kaya">Meet Kaya</a>
        <a href="#faq">FAQ</a>
      </nav>
      <a className="pill" href={storeUrl}>
        Get Purrse <span>↗</span>
      </a>
    </header>
  );
}
// The original store artwork includes the old name in two captions.
// Keep their replacements aligned with the 1320 × 2868 source at any display size.
function AppScreenshot({
  id,
  name,
  alt,
}: {
  id?: string;
  name: string;
  alt: string;
}) {
  return (
    <svg id={id} viewBox="0 0 1320 2868" role="img" aria-label={alt}>
      <image href={"/assets/" + name + ".png"} width="1320" height="2868" />
      {name === "home" && (
        <g fill="#5d617b">
          <rect x="460" y="2229" width="230" height="91" fill="white" />
          <text x="468" y="2264" fontSize="34" fontWeight="600">
            Feed Kaya
          </text>
          <text x="468" y="2307" fontSize="30" fontWeight="400">
            Kaya is full
          </text>
        </g>
      )}
      {name === "learn" && (
        <>
          <rect x="92" y="619" width="1010" height="70" fill="#fcf5ea" />
          <text x="96" y="669" fill="#5d617b" fontSize="50" fontWeight="600">
            Short lessons with Kaya as your teacher.
          </text>
        </>
      )}
    </svg>
  );
}
function Hero({ onTour }: { onTour: () => void }) {
  return (
    <section className="hero">
      <div className="copy">
        <h1>
          Mind your money.
          <br />
          <em>Feed your cat.</em>
        </h1>
        <p>
          Track spending, set budgets, and save for your goals with Kaya, your
          virtual cat.
        </p>
        <div className="actions">
          <a className="badge" href={storeUrl}>
            <svg
              width="29"
              height="34"
              viewBox="0 0 30 34"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M15 8C14 4 18 0 22 0C22 4 19 8 15 8M26.8 11.4C21.4 15 22.5 22 28 24C26 29 23 34 20 33C16 31 14 31 10 33C5 34 0 23 1 16C1.4 10 7 6 12 9C16 11 17 8 21 8Q25 8 26.8 11.4" />
            </svg>
            <div>
              Download on the<strong>App Store</strong>
            </div>
          </a>
          <button id="tour" onClick={onTour}>
            <span>▶</span> See how it works
          </button>
        </div>
      </div>
      <div className="art">
        <div className="phone">
          <AppScreenshot
            name="home"
            alt="Purrse home screen with Kaya’s pixel art room and daily quests"
          />
        </div>
        <img className="cat" src="/assets/wave.webp" alt="Kaya waving" />
        <img className="coin big" src="/assets/icon-coin.webp" alt="" />
        <img className="coin small" src="/assets/icon-coin.webp" alt="" />
        <img className="spark first" src="/assets/icon-star.webp" alt="" />
        <img className="spark second" src="/assets/icon-star.webp" alt="" />
        <img className="spark third" src="/assets/icon-star.webp" alt="" />
      </div>
    </section>
  );
}
function Features() {
  return (
    <section id="features">
      <h2>
        Small habits. <em>Big rewards.</em>
      </h2>
      <div className="cards">
        <article>
          <img src="/assets/icon-receipt.webp" alt="" />
          <h3>Log a spend</h3>
          <p>
            Enter the amount, pick a category, and you’re done. Even your
            afternoon kopi counts.
          </p>
        </article>
        <article>
          <img src="/assets/icon-pie.webp" alt="" />
          <h3>Plan your month</h3>
          <p>
            Set budgets by category and see how much you have left in ringgit as
            you go.
          </p>
        </article>
        <article>
          <img src="/assets/icon-piggy.webp" alt="" />
          <h3>Save for a goal</h3>
          <p>
            Give your next trip a target. Record what you put aside and watch
            your savings grow.
          </p>
        </article>
      </div>
    </section>
  );
}
function MeetKaya({ onTour }: { onTour: () => void }) {
  return (
    <section id="kaya">
      <img src="/assets/sit.webp" alt="Kaya the calico cat" />
      <div>
        <h2>
          Meet <em>Kaya.</em>
        </h2>
        <p>
          Check in to feed Kaya and complete daily quests. Earn coins for a new
          toy, a comfy bed, or even a whole new room.
        </p>
        <p>When you have two minutes, join Kaya for a short money lesson.</p>
        <button className="pill" id="room" onClick={onTour}>
          See Kaya’s room →
        </button>
      </div>
    </section>
  );
}
function FAQ() {
  return (
    <section id="faq">
      <h2>Frequently asked questions</h2>
      <details>
        <summary>How do I track a purchase?</summary>
        <p>
          Tap the plus button, enter what you spent in RM, choose a category,
          then review and save the expense.
        </p>
      </details>
      <details>
        <summary>Does setting a savings goal move money?</summary>
        <p>
          No. You put the money aside yourself and record the amount in Purrse
          to track your progress.
        </p>
      </details>
      <details>
        <summary>What are paw coins for?</summary>
        <p>
          They’re in-app rewards you can spend in the shop on furniture, rooms,
          and toys for Kaya.
        </p>
      </details>
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <a href="#">↑ Back to top</a>
      <a href="/privacy/">Privacy Policy</a>
      <a href="/terms/">Terms of Service</a>
      <a href={storeUrl}>Purrse on the App Store ↗</a>
    </footer>
  );
}
function Tour({ start, onClose }: { start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const [name, description] = slides[index];
  const move = (step: number) =>
    setIndex((current) => (current + step + slides.length) % slides.length);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label="Purrse app tour"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
    >
      <button id="close" aria-label="Close tour" onClick={onClose}>
        ×
      </button>
      <AppScreenshot id="slide" name={name} alt={description} />
      <div className="controls">
        <button aria-label="Previous screenshot" onClick={() => move(-1)}>
          ←
        </button>
        <output>
          {index + 1} / {slides.length}
        </output>
        <button aria-label="Next screenshot" onClick={() => move(1)}>
          →
        </button>
      </div>
    </dialog>
  );
}
function App() {
  const [start, setStart] = useState<number | null>(null);
  return (
    <>
      <Header />
      <main>
        <Hero onTour={() => setStart(0)} />
        <Features />
        <MeetKaya
          onTour={() => setStart(slides.findIndex(([name]) => name === "room"))}
        />
        <FAQ />
      </main>
      <Footer />
      {start !== null && <Tour start={start} onClose={() => setStart(null)} />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
