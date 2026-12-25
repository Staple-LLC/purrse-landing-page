import { useEffect, useRef, useState } from "react";

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Purrse home">
      <img src="/assets/paw.svg" width="35" height="35" alt="" />
      Purrse
    </a>
  );
}

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      className={diagonal ? "diagonal" : undefined}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 12H20M13 5L20 12L13 19" />
    </svg>
  );
}

export function BetaButton({ open }: { open: () => void }) {
  return (
    <button className="pill beta" onClick={open} aria-haspopup="dialog">
      <svg
        width="21"
        height="24"
        viewBox="0 0 30 34"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M15 8C14 4 18 0 22 0C22 4 19 8 15 8M26.8 11.4C21.4 15 22.5 22 28 24C26 29 23 34 20 33C16 31 14 31 10 33C5 34 0 23 1 16C1.4 10 7 6 12 9C16 11 17 8 21 8Q25 8 26.8 11.4" />
      </svg>
      Join the iOS beta
    </button>
  );
}

export function Header({ open }: { open: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => setExpanded(false);
  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [expanded]);
  return (
    <header
      ref={header}
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          close();
          menu.current?.focus();
        }
      }}
    >
      <Brand />
      <button
        className="pill get"
        onClick={() => {
          close();
          open();
        }}
        aria-haspopup="dialog"
      >
        Get Purrse <Arrow diagonal />
      </button>
      <button
        ref={menu}
        className="menu"
        aria-controls="navigation"
        aria-expanded={expanded}
        aria-label={expanded ? "Close menu" : "Open menu"}
        onClick={() => setExpanded(!expanded)}
      >
        <svg
          width="24"
          height="24"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={expanded ? "M5 5L19 19M5 19L19 5" : "M3 8H21M3 16H21"} />
        </svg>
      </button>
      <nav
        id="navigation"
        aria-label="Main"
        className={expanded ? "expanded" : undefined}
        onClick={close}
      >
        <a href="#features">Features</a>
        <a href="#kaya">Meet Kaya</a>
        <a href="#tools">Free tools</a>
        <a href="#faq">FAQ</a>
      </nav>
    </header>
  );
}

function KayaArt() {
  return (
    <div
      className="kaya-art"
      role="img"
      aria-label="Kaya hugs a paw coin beside a seven-day streak and a savings goal at 75 percent."
    >
      <img
        className="kaya"
        src="/assets/launch-caught.webp"
        width="600"
        height="673"
        alt=""
        fetchPriority="high"
      />
      <svg
        className="signature"
        viewBox="0 0 135 108"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.3"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <g transform="rotate(-10 60 16)">
          <path d="M38 4Q35 15 33 32M57 5Q44 14 35 18Q39 20 52 34M69 20C63 11 50 29 55 32C59 35 68 23 70 17Q64 41 79 22M82 17Q76 43 96 18C91 39 84 54 77 49Q68 43 101 27M116 20C108 11 96 31 103 32Q109 33 117 17Q111 42 128 24" />
        </g>
        <path
          d="M88 57C91 90 53 97 51 79C49 62 94 89 10 95M21 83Q16 91 5 94L21 104"
          strokeWidth="2.8"
        />
      </svg>
      <img className="coin one" src="/assets/icon-coin.webp" alt="" />
      <img className="coin two" src="/assets/icon-coin.webp" alt="" />
      {["a", "b", "c", "d"].map((key) => (
        <img
          key={key}
          className={"spark " + key}
          src="/assets/sparkle.webp"
          alt=""
        />
      ))}
      <div className="chip streak" aria-hidden="true">
        <img src="/assets/icon-flame.webp" alt="" />
        <strong>7-day streak!</strong>
      </div>
      <div className="chip saving" aria-hidden="true">
        <img src="/assets/icon-piggy.webp" alt="" />
        <div>
          <strong>Savings goal</strong>
          <div className="bar">
            <i />
          </div>
        </div>
        <b>75%</b>
      </div>
    </div>
  );
}

export function Hero({ open, tour }: { open: () => void; tour: () => void }) {
  return (
    <section className="hero">
      <div className="hero-inner wrap">
        <div className="hero-text">
          <h1>
            Mind your money.
            <br />
            <em>
              Feed your cat.
              <svg
                viewBox="0 0 232 18"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M1 13C41 0 171-6 229 11Q235 14 227 14C141 8 91 9 5 17Q0 17 1 13Z"
                  fill="currentColor"
                />
              </svg>
            </em>
          </h1>
          <p>
            Track expenses and budget around payday. Log a purchase or a
            no-spend day to feed Kaya, your virtual cat.
          </p>
          <div className="actions">
            <BetaButton open={open} />
            <button className="tour-link" onClick={tour} aria-haspopup="dialog">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                aria-hidden="true"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="14.6"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  fill="currentColor"
                  d="M12.5 10.5q0-1 1-.5l9 5.3q1 .7 0 1.4l-9 5.3q-1 .5-1-.5Z"
                />
              </svg>
              Watch the video · 30s
            </button>
          </div>
        </div>
        <KayaArt />
      </div>
    </section>
  );
}
