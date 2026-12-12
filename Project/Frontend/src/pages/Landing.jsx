import GuideDemo from "../components/GuideDemo";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  Inbox,
  Languages,
  Menu,
  MessagesSquare,
  Play,
  Sparkles,
  Users,
  X,
} from "../components/icons";
import { Brand } from "../components/Brand";
import useAuthStore from "../store/authStore";
import "./landing.css";

const features = [
  [
    Inbox,
    "Shared inbox",
    "See customer messages, files and past replies together. Filter tickets by status or topic.",
  ],
  [
    Sparkles,
    "AI reply drafts",
    "Use your FAQs and support guides to draft a response. Edit it before you send it.",
  ],
  [
    Users,
    "Team assignments",
    "Give each ticket an owner and hand off complex requests with the full conversation.",
  ],
  [
    Languages,
    "Multilingual chat",
    "Let customers choose from seven languages when they start a conversation.",
  ],
  [
    Clock3,
    "Response targets",
    "Set a deadline for the first reply. Overdue tickets go to an admin as urgent.",
  ],
  [
    ChartNoAxesCombined,
    "Support reports",
    "Check reply times, ticket volume and customer ratings to see where your team needs help.",
  ],
];
const questions = [
  [
    "How do customers start a chat?",
    "Share the chat link from your admin panel or embed the chat widget on your website. Customers can start a conversation without creating an account.",
  ],
  [
    "Where does the AI get its answers?",
    "Add common questions and answers under FAQs. You can also upload text or Markdown guides in the knowledge base. Use information you’re comfortable sharing with customers.",
  ],
  [
    "Can a person take over a conversation?",
    "Yes. Your team can open the ticket, read the conversation and reply directly. You can also assign it to another team member.",
  ],
  [
    "How do I collect feedback?",
    "Mark a ticket as resolved. The customer can then rate their experience from one to five stars in the chat.",
  ],
];
const samples = [
  [
    "Maya Chen",
    "Where can I find my invoice?",
    "Billing",
    "Open",
    "Open Billing in your account and select the invoice you want to download.",
  ],
  [
    "Noah Ellis",
    "Can I change my delivery address?",
    "Shipping",
    "In progress",
    "Please send your order number so I can check whether it has shipped.",
  ],
  [
    "Priya Rao",
    "How do I reset my password?",
    "Technical",
    "Resolved",
    "Select Forgot password on the sign-in page and enter your work email.",
  ],
];
const sections = [
  ["Overview", ChartNoAxesCombined],
  ["Tickets", Inbox],
  ["Knowledge base", BookOpen],
];

function Overview() {
  return (
    <>
      <div className="metrics">
        {[
          [MessagesSquare, "Total tickets", "1,248"],
          [Inbox, "Open tickets", "86"],
          [CircleCheck, "Resolved", "1,102"],
          [Clock3, "First reply", "2m 14s"],
        ].map(([Icon, label, value]) => (
          <div key={label}>
            <Icon size={17} />
            {label}
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="graphs">
        <div>
          Ticket volume <small>Last 7 days</small>
          <svg
            viewBox="0 0 550 148"
            role="img"
            aria-label="Sample ticket volume rising over a week"
          >
            <defs>
              <linearGradient id="area" x2="0" y2="1">
                <stop stopColor="#786fff" stopOpacity=".34" />
                <stop offset="1" stopColor="#786fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[20, 55, 90, 125].map((y) => (
              <path key={y} stroke="#ececf3" d={"M0 " + y + "h550"} />
            ))}
            <path
              d="M0 116 Q30 94 56 102 T112 87 T162 74 T222 60 T286 69 T349 48 T408 43 T477 30 T548 9 V148 H0"
              fill="url(#area)"
            />
            <path
              d="M0 116 Q30 94 56 102 T112 87 T162 74 T222 60 T286 69 T349 48 T408 43 T477 30 T548 9"
              fill="none"
              stroke="#635bfa"
              strokeWidth="3"
            />
          </svg>
          <div className="days">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </div>
        <div>
          Resolution rate
          <div className="resolution-ring">
            <strong>88.3%</strong>
          </div>
        </div>
      </div>
    </>
  );
}

function Preview({ view, setView }) {
  const [selected, select] = useState(0);
  return (
    <section
      className="preview"
      id="demo"
      aria-label="Interactive sample workspace"
    >
      <div className="sample">
        <aside>
          <Brand preview />
          <small>Workspace</small>
          {sections.map(([label, Icon], i) => (
            <button
              key={label}
              aria-pressed={view === i}
              onClick={() => setView(i)}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </aside>
        <div className="sample-panel" key={view}>
          <header>
            <h2>{sections[view][0]}</h2>
            <span>Demo workspace</span>
            <b>JD</b>
          </header>
          {view === 0 ? (
            <Overview />
          ) : view === 1 ? (
            <div className="demo-list">
              {samples.map(([name, subject, category, status], i) => (
                <button
                  key={name}
                  aria-pressed={selected === i}
                  onClick={() => select(i)}
                >
                  <b>{name}</b>
                  <span>{subject}</span>
                  <span>{category}</span>
                  <em>{status}</em>
                </button>
              ))}
              <article key={selected}>
                <strong>
                  <Sparkles size={16} /> Suggested reply
                </strong>
                {samples[selected][4]}
              </article>
            </div>
          ) : (
            <div className="demo-list">
              {samples.map(([, question, , , answer]) => (
                <article key={question}>
                  <strong>
                    <BookOpen size={16} />
                    {question}
                  </strong>
                  {answer}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Question({question,answer}) {
  const [expanded, toggle] = useState(false);
  const id = useId();
  return <div className="t-acc" data-open={expanded}>
    <button className="t-acc-head" aria-expanded={expanded} aria-controls={id}
      onClick={() => toggle(!expanded)}>
      {question}<ChevronDown size={20} className="t-acc-chevron"/>
    </button>
    <div id={id} className="t-acc-panel" aria-hidden={!expanded}>
      <div className="t-acc-panel-inner"><p>{answer}</p></div>
    </div>
  </div>;
}

export default function Landing() {
  const page = useRef(null);
  const [intro, setIntro] = useState(() =>
    (!window.location.hash || window.location.hash === "#home") &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    // Paint the sky and initial layout before the first beat starts.
    const sky = page.current.firstElementChild;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => sky.classList.add("playing"));
    });
    // Let visitors skip the entrance by moving down the page.
    const skip = () => {
      if (window.scrollY > 48) setIntro(false);
    };
    window.addEventListener("scroll", skip, { passive: true });
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.06 });
    const targets = page.current.querySelectorAll(
      "main section > span, main section > h2, .feature-grid article, #setup > div, .t-acc, .closing, footer"
    );
    targets.forEach((node) => observer.observe(node));
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", skip);
      observer.disconnect();
    };
  }, []);
  const signedIn = useAuthStore((s) => s.isAuthenticated);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(0);
  const destination = signedIn ? "/tickets" : "/signup";
  const action = signedIn ? "Open workspace" : "Get started";
  const links = (
    <>
      <a href="#home">Home</a>
      <a href="#features">Features</a>
      <a href="#setup">How it works</a>
      <a href="#faq">FAQs</a>
    </>
  );
  return (
    <div className="landing" id="home" ref={page}>
      <div
        className={intro ? "sky intro" : "sky"}
        onFocusCapture={() => setIntro(false)}
        onPointerDown={() => setIntro(false)}
        onAnimationEnd={(event) => {
          if (event.animationName === "expand-preview") setIntro(false);
        }}
      >
        <header className="topbar">
          <Brand />
          <nav
            className={open ? "expanded" : ""}
            onClick={() => setOpen(false)}
          >
            {links}
          </nav>
          <div>
            {!signedIn && (
              <Link className="login-link" to="/login">
                Log in
              </Link>
            )}
            <Link className="dark-link" to={destination}>
              {action}
            </Link>
            <button
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <span className="t-icon-swap" data-state={open ? "b" : "a"}>
                <Menu className="t-icon" data-icon="a"/>
                <X className="t-icon" data-icon="b"/>
              </span>
            </button>
          </div>
        </header>
        <div className="hero">
          <span>
            <Sparkles size={16} /> AI-powered help desk
          </span>
          <h1>
            <span>Customer support that</span>{" "}
            <span>feels personal</span>
          </h1>
          <p>
            Bring every chat and ticket into one inbox. HelpDeskAI drafts
            answers from your guides so your team can spend more time with
            customers.
          </p>
          <div>
            <Link to={destination}>
              {action}
              <ArrowRight size={17} />
            </Link>
            <a href="#demo" onClick={() => setView(1)}>
              <Play size={18} />
              Try the demo
            </a>
          </div>
        </div>
        <Preview view={view} setView={setView} />
      </div>
      <main>
        <section id="features">
          <span>Features</span>
          <h2>From first question to final reply</h2>
          <div className="feature-grid">
            {features.map(([Icon, title, text]) => (
              <article key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="setup">
          <div>
            <span>How it works</span>
            <h2>Set up your support desk</h2>
            <ol>
              {[
                "Create a workspace and add your team.",
                "Add FAQs or upload your support guides.",
                "Share your chat link or embed it on your site.",
              ].map((step) => (
                <li key={step}>
                  <Check size={20} />
                  {step}
                </li>
              ))}
            </ol>
            <Link to={destination}>
              {action} <ArrowRight size={18} />
            </Link>
          </div>
          <div className="sky guide-scene" role="img" aria-label="Example chat. To invite a teammate, open Team in the admin panel and enter their name, email and temporary password.">
            <GuideDemo/>
          </div>
        </section>
        <section id="faq">
          <span>FAQs</span>
          <h2>Frequently asked questions</h2>
          {questions.map(([q, a]) => (
            <Question key={q} question={q} answer={a}/>
          ))}
        </section>
      </main>
      <section className="closing">
        <h2>Ready for your first conversation?</h2>
        <Link className="dark-link" to={destination}>
          {signedIn ? action : "Create your workspace"}
          <ArrowRight size={18} />
        </Link>
      </section>
      <footer>
        <Brand />
        <nav>{links}</nav>
        <p>© {new Date().getFullYear()} HelpDeskAI</p>
      </footer>
    </div>
  );
}
