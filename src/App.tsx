import { useState, useEffect, useMemo } from "react";
import { Header, Hero, Brand, Arrow, BetaButton } from "./Hero.tsx";
import Dialogs, { contact, type Panel } from "./Dialogs.tsx";

import {
  browserRegion,
  chooseRegion,
  currencies,
  makeMoney,
  rememberCurrency,
} from "./money.ts";

function ProgressBar({ amount, goal }: { amount: number; goal: number }) {
  return (
    <div className="meter">
      <span style={{ width: (100 * amount) / goal + "%" }} />
    </div>
  );
}

function Features() {
  const [logged, setLogged] = useState(false);
  const [limit, setLimit] = useState(400);
  const [saved, setSaved] = useState(750);
  // The server and first browser render share one example. Personalise after hydration.
  const [region, setRegion] = useState(() => chooseRegion("en-US"));
  useEffect(() => {
    function sync() {
      setRegion(browserRegion());
    }
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, []);
  const money = useMemo(() => makeMoney(region), [region]);
  const price = (value: number) => money.format(money.sample(value), true);
  const spent = money.sample(200) + (logged ? money.sample(12.5) : 0);

  return (
    <section className="features wrap" id="features">
      <h2>
        Small habits. <em>Big rewards.</em>
      </h2>
      <p>Try logging a sample lunch and see what’s left in your food budget.</p>
      <label className="demo-currency">
        Example currency
        <select
          value={money.code}
          onChange={(e) => {
            const code = e.target.value;
            rememberCurrency(code);
            setRegion({ ...region, code });
          }}
        >
          {currencies.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="examples">
        <article className="expense">
          <img src="/assets/icon-receipt.webp" alt="" loading="lazy" />
          <h3>Log an expense</h3>
          <p>
            Enter the amount and pick a category. Your first entry of the day
            feeds Kaya.
          </p>
          <div className="sample">
            <div className="sample-row">
              {logged ? (
                <>
                  <img
                    src="/assets/feed.webp"
                    key="kaya"
                    alt=""
                    width="44"
                    height="40"
                  />
                  <span role="status">Kaya’s fed!</span>
                </>
              ) : (
                <>
                  <img
                    src="/assets/food.png"
                    key="food"
                    alt=""
                    width="32"
                    height="32"
                    loading="lazy"
                  />
                  Lunch
                </>
              )}{" "}
              <strong>
                <bdi>{money.format(money.sample(12.5))}</bdi>
              </strong>
            </div>
            <button className="demo-button" onClick={() => setLogged(!logged)}>
              {logged ? "Undo lunch" : "Log lunch"}
              <span aria-hidden="true">{logged ? "↶" : "+"}</span>
            </button>
          </div>
        </article>
        <article className="budget">
          <img src="/assets/icon-pie.webp" alt="" loading="lazy" />
          <h3>Plan your budget</h3>
          <p>
            Choose a weekly or monthly limit for each category and see what’s
            left as you spend.
          </p>
          <div className="sample">
            <div className="sample-row">
              <label htmlFor="limit">Food budget</label>
              <select
                id="limit"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
              >
                {[300, 400, 500].map((value) => (
                  <option key={value} value={value}>
                    {price(value)}
                  </option>
                ))}
              </select>
            </div>
            <ProgressBar amount={spent} goal={money.sample(limit)} />
            <div className="sample-note" role="status">
              <strong>
                <bdi>{money.format(money.sample(limit) - spent)}</bdi>
              </strong>{" "}
              left {logged ? "after lunch" : "this month"}
            </div>
          </div>
        </article>
        <article className="goal">
          <img src="/assets/icon-piggy.webp" alt="" loading="lazy" />
          <h3>Save for a goal</h3>
          <p>
            Give your next trip a target. Track what you put aside, one deposit
            at a time.
          </p>
          <div className="sample">
            <div className="sample-row">
              Japan trip <strong>{saved / 10}%</strong>
            </div>
            <ProgressBar amount={saved} goal={1000} />
            <div className="sample-row">
              <div className="sample-note" role="status">
                {saved === 1000 ? (
                  <strong>Goal reached!</strong>
                ) : (
                  <>
                    <strong>
                      <bdi>{price(saved)}</bdi>
                    </strong>{" "}
                    / <bdi>{price(1000)}</bdi>
                  </>
                )}
              </div>
              <button
                aria-label={
                  saved === 1000
                    ? "Reset Japan trip savings"
                    : "Add " + price(50) + " to Japan trip savings"
                }
                onClick={() => setSaved(saved === 1000 ? 750 : saved + 50)}
              >
                {saved === 1000 ? "Reset" : "+ " + price(50)}
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function MeetKaya({ lesson }: { lesson: () => void }) {
  const [night, setNight] = useState(false);
  return (
    <section id="kaya" className="meet wrap">
      <div className="meet-copy">
        <h2>
          Meet <em>Kaya.</em>
        </h2>
        <p>
          Kaya gets a meal when you log your first expense of the day. Spent
          nothing? Mark a no-spend day to feed Kaya and keep your streak.
        </p>
        <p>
          Complete daily quests to earn paw coins for a cosy bed, a scratching
          post, or a whole new room. Kaya also teaches two-minute money lessons.
        </p>
        <button className="lesson" onClick={lesson} aria-haspopup="dialog">
          See a sample lesson <Arrow />
        </button>
      </div>
      <div className="room">
        {/* Separate the two tilted room views from the original store illustration. */}
        <div className="window">
          <img
            alt={
              night
                ? "Kaya’s pixel art room by lamplight"
                : "Kaya in her sunlit room with a cat tree and a bed"
            }
            loading="lazy"
            src="/assets/poses/tour-room.webp"
            className={night ? "night" : "day"}
          />
        </div>
        <img
          className="visitor"
          src={night ? "/assets/sleep.webp" : "/assets/poses/leap.webp"}
          loading="lazy"
          alt=""
        />
        <div className="clock" role="group" aria-label="Time in Kaya’s room">
          <button onClick={() => setNight(false)} aria-pressed={!night}>
            Day
          </button>
          <button onClick={() => setNight(true)} aria-pressed={night}>
            Night
          </button>
        </div>
      </div>
    </section>
  );
}

const faqs = [
  [
    "What is Purrse?",
    "Purrse is a budgeting app for iPhone. Track daily expenses and savings goals while you care for Kaya, your virtual cat. Choose English, Bahasa Melayu or Simplified Chinese on the welcome screen or in Profile.",
  ],
  [
    "Which currencies does Purrse support?",
    "Choose one of " +
      currencies.length +
      " currencies for your account, including US dollars, euros, British pounds, Japanese yen and Malaysian ringgit. You can change it before you record money. After that, the currency is locked. Purrse doesn’t convert balances.",
  ],
  [
    "Can I budget from payday to payday?",
    "Yes. Plan weekly, every two weeks, twice a month or monthly. If you get paid on the 25th, for example, you can start each monthly budget on the 25th.",
  ],
  [
    "Do I need to connect my bank account?",
    "No. You enter your expenses and savings yourself. Setting a savings goal in Purrse records your progress without moving any money.",
  ],
  [
    "How do I earn paw coins?",
    "Check in with Kaya and complete daily quests, like logging an evening expense or putting money aside. Use your coins in the shop to decorate Kaya’s home.",
  ],
  [
    "How do I get Purrse on my iPhone?",
    "Purrse is currently in beta. Request an invitation by email. When you receive your invitation, open it on your iPhone and follow the steps in Apple’s TestFlight app.",
  ],
];

function FAQ() {
  return (
    <section className="faq wrap" id="faq">
      <div>
        <h2>Questions?</h2>
        <p>
          You can always <a href={"mailto:" + contact}>email us</a>.
        </p>
        <img
          src="/assets/poses/teach-point.webp"
          loading="lazy"
          alt=""
          width="178"
          height="178"
        />
      </div>
      <div className="questions">
        {faqs.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const open = () => setPanel("beta");
  return (
    <>
      <a className="skip" href="#features">
        Skip to features
      </a>
      <Header open={open} />
      <main>
        <Hero open={open} tour={() => setPanel("tour")} />
        <Features />
        <MeetKaya lesson={() => setPanel("lesson")} />
        <section id="tools" className="wrap money-tools">
          <h2>
            Free <em>money tools.</em>
          </h2>
          <p>
            Plan your budget, check today’s spending or work out how much to
            save. No sign-up needed.
          </p>
          <nav aria-label="Money tools">
            <a href="/monthly-budget-planner/">
              <img
                loading="lazy"
                width="60"
                height="60"
                src="/assets/icon-pie.webp"
                alt=""
              />
              Monthly budget planner
              <Arrow />
            </a>
            <a href="/daily-expense-tracker/">
              <img
                loading="lazy"
                width="60"
                height="60"
                src="/assets/icon-receipt.webp"
                alt=""
              />
              Daily expense tracker
              <Arrow />
            </a>
            <a href="/savings-goal-calculator/">
              <img
                loading="lazy"
                width="60"
                height="60"
                src="/assets/icon-piggy.webp"
                alt=""
              />
              Savings goal calculator
              <Arrow />
            </a>
          </nav>
        </section>
        <FAQ />
        <section className="end">
          <img
            src="/assets/poses/peek.webp"
            alt=""
            loading="lazy"
            width="180"
            height="111"
          />
          <h2>
            Kaya’s ready <em>when you are.</em>
          </h2>
          <BetaButton open={open} />
        </section>
      </main>
      <footer>
        <Brand />
        <a href="/privacy/">Privacy Policy</a>
        <a href="/terms/">Terms of Service</a>
        <a href={"mailto:" + contact}>Contact</a>
        <a href="#">Back to top ↑</a>
      </footer>
      {panel && <Dialogs panel={panel} onClose={() => setPanel(null)} />}
    </>
  );
}
