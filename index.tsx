import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Gamepad2,
  Monitor,
  Zap,
  Wifi,
  Headphones,
  Users,
  Armchair,
  Check,
  Menu,
  X,
  Crosshair,
  Clock3,
  ShieldCheck,
  Instagram,
  Youtube,
  CheckCircle2,
} from "lucide-react";
import arena from "@/assets/arena.asset.json";
import pc from "@/assets/pc.asset.json";
import ps5 from "@/assets/ps5.asset.json";
import racing from "@/assets/racing.asset.json";
import vip from "@/assets/vip.asset.json";
import valorant from "@/assets/valorant-agents.asset.json";
import gta from "@/assets/gta.asset.json";
import cs2 from "@/assets/cs2.asset.json";
import fc from "@/assets/fc.asset.json";
import cod from "@/assets/cod.asset.json";
import minecraft from "@/assets/minecraft.asset.json";
import { plans, zones, slots, bookingSchema, type BookingInput } from "@/lib/booking";
import { saveDemoBooking } from "@/lib/booking.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEXUS ARENA — Enter the game. Own the night." },
      {
        name: "description",
        content:
          "Your ultimate gaming destination. Explore premium PC gaming, PS5, racing simulators, popular games and sample gaming packages.",
      },
      { property: "og:title", content: "NEXUS ARENA — Enter the game. Own the night." },
      {
        property: "og:description",
        content: "Play harder. Compete smarter. Level up at your next-level gaming destination.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
const zoneCards = [
  {
    name: zones[0],
    image: pc.url,
    label: "PRECISION. POWER. PERFORMANCE.",
    description: "Built for high FPS and even higher ambitions.",
    Icon: Monitor,
    tag: "PC",
  },
  {
    name: zones[1],
    image: ps5.url,
    label: "NEXT-GEN STARTS HERE.",
    description: "Big screens. Iconic titles. Epic couch battles.",
    Icon: Gamepad2,
    tag: "CONSOLE",
  },
  {
    name: zones[2],
    image: racing.url,
    label: "FEEL EVERY TURN.",
    description: "Get in the cockpit. Leave the ordinary behind.",
    Icon: Crosshair,
    tag: "SIM RACING",
  },
  {
    name: zones[3],
    image: vip.url,
    label: "YOUR SQUAD. YOUR SPACE.",
    description: "A private arena for your next legendary session.",
    Icon: ShieldCheck,
    tag: "EXCLUSIVE",
  },
];
const games = [
  {
    name: "Valorant",
    image: valorant.url,
    genre: "TACTICAL FPS",
    description:
      "Precision gunplay meets game-changing abilities. Bring your squad and make every round count.",
  },
  {
    name: "GTA V",
    image: gta.url,
    genre: "OPEN WORLD",
    description:
      "Explore Los Santos, chase your next adventure and create your own story in a massive open world.",
  },
  {
    name: "Counter-Strike 2",
    image: cs2.url,
    genre: "COMPETITIVE FPS",
    description:
      "The classic tactical showdown. Master the maps, work as a team and clutch the final round.",
  },
  {
    name: "EA SPORTS FC",
    image: fc.url,
    genre: "SPORTS",
    description: "Take the pitch, pick your club and settle the score with your friends.",
  },
  {
    name: "Call of Duty",
    image: cod.url,
    genre: "ACTION FPS",
    description:
      "Fast-paced action and intense firefights. Gear up for your next multiplayer session.",
  },
  {
    name: "Minecraft",
    image: minecraft.url,
    genre: "SANDBOX",
    description:
      "Build something extraordinary, explore new worlds and turn your imagination into an adventure.",
  },
];
const perks = [
  {
    Icon: Monitor,
    title: "Performance, unleashed",
    text: "High-performance PCs for smooth, competitive play.",
  },
  {
    Icon: Headphones,
    title: "Gear that goes harder",
    text: "Premium peripherals. Every click, every sound.",
  },
  {
    Icon: Wifi,
    title: "Stay ahead. Not behind.",
    text: "High-speed internet built for uninterrupted gaming.",
  },
  {
    Icon: Armchair,
    title: "Comfort for the long run",
    text: "Settle in with ergonomic seating and good vibes.",
  },
  {
    Icon: Users,
    title: "Find your people",
    text: "A friendly community with a shared love of the game.",
  },
];
function Brand() {
  return (
    <a href="#home" className="brand" aria-label="NEXUS ARENA home">
      <span className="brand-mark" aria-hidden="true">
        N<span />
      </span>
      <span>
        NEXUS<span className="brand-arena">ARENA</span>
      </span>
    </a>
  );
}
function SectionTitle({
  number,
  eyebrow,
  title,
  accent,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  accent: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div className="eyebrow">
        <span>{number} /</span> {eyebrow}
      </div>
      <h2>
        {title} <span>{accent}</span>
      </h2>
      {description && <p>{description}</p>}
    </div>
  );
}
function Index() {
  const hydrated = useHydrated();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<(typeof games)[number] | null>(null);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [zone, setZone] = useState<string>(zones[0]);
  const [duration, setDuration] = useState(3);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{ id: string; data: BookingInput } | null>(null);
  const save = useServerFn(saveDemoBooking);
  const mutation = useMutation({ mutationFn: save });
  const selectBooking = (newZone?: string, hours?: number) => {
    if (newZone) setZone(newZone);
    if (hours) setDuration(hours);
    setConfirmation(null);
  };
  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = bookingSchema.safeParse({
      customer_name: form.get("customer_name"),
      phone: form.get("phone"),
      zone,
      session_date: form.get("session_date"),
      time_slot: form.get("time_slot"),
      duration,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      if (result.ok) setConfirmation({ id: result.id, data: parsed.data });
      else setError(result.message);
    } catch {
      setError("Your demo booking could not be saved. Please try again.");
    }
  }
  const navItems = [
    { name: "Home", href: "#home" },
    { name: "Games", href: "#games" },
    { name: "Gaming Zones", href: "#zones" },
    { name: "Pricing", href: "#pricing" },
    { name: "About Us", href: "#about" },
  ];
  return (
    <div className="nexus-site">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((n) => (
              <a key={n.name} href={n.href} className={n.name === "Home" ? "nav-active" : ""}>
                {n.name}
              </a>
            ))}
          </nav>
          <a href="#booking" className="button button-orange header-book">
            BOOK YOUR SLOT <ArrowUpRight size={16} />
          </a>
          <button
            className="mobile-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navItems.map((n) => (
              <a key={n.name} href={n.href} onClick={() => setMobileOpen(false)}>
                {n.name}
              </a>
            ))}
            <a href="#booking" onClick={() => setMobileOpen(false)}>
              Book your slot <ArrowUpRight size={16} />
            </a>
          </nav>
        )}
      </header>
      <main>
        <section id="home" className="hero">
          <img
            src={arena.url}
            alt="Futuristic gaming arena with purple RGB lighting and orange neon accents"
            width={1792}
            height={1008}
            fetchPriority="high"
            className="hero-image"
          />
          <div className="hero-shade" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-content container">
            <div className="status-pill">
              <span className="status-dot" /> ARENA OPEN NOW <span className="demo-tag">DEMO</span>
            </div>
            <p className="hero-kicker">
              <span /> NOT JUST GAMING. A WHOLE NEW LEVEL.
            </p>
            <h1>
              ENTER THE GAME.
              <br />
              <span>OWN THE NIGHT.</span>
            </h1>
            <p className="hero-subtitle">
              Your ultimate gaming destination.
              <br />
              Play harder. Compete smarter. Level up.
            </p>
            <div className="hero-actions">
              <a className="button button-orange" href="#booking">
                BOOK YOUR SLOT <ArrowUpRight size={19} />
              </a>
              <a className="button button-outline" href="#games">
                <Gamepad2 size={19} /> EXPLORE GAMES
              </a>
            </div>
            <div className="hero-features">
              <span>
                <Zap size={15} /> HIGH-PERFORMANCE RIGS
              </span>
              <span>
                <Wifi size={15} /> ULTRA-FAST INTERNET
              </span>
              <span>
                <Users size={15} /> ONE EPIC COMMUNITY
              </span>
            </div>
          </div>
          <div className="hero-coordinate">
            EST. FOR THE NEXT GENERATION <span>01 — NEXUS ARENA</span>
          </div>
          <a href="#zones" className="scroll-cue">
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown size={17} />
          </a>
          <div className="hero-corner">
            <span className="corner-line" />
            <Gamepad2 size={26} />
            <div>
              YOUR NEXT LEVEL
              <br />
              <strong>STARTS HERE.</strong>
            </div>
            <ArrowUpRight size={24} />
          </div>
        </section>
        <div className="ticker" aria-label="Arena experiences">
          <span>PLAY WITHOUT LIMITS</span>
          <span className="ticker-star">✦</span>
          <span>BUILT FOR GAMERS</span>
          <span className="ticker-star">✦</span>
          <span>YOUR SQUAD. YOUR ARENA.</span>
          <span className="ticker-star">✦</span>
          <span>LEVEL UP YOUR NIGHT</span>
          <span className="ticker-star">✦</span>
        </div>
        <section className="section container" id="zones">
          <div className="section-top">
            <SectionTitle
              number="01"
              eyebrow="FIND YOUR BATTLEGROUND"
              title="CHOOSE YOUR"
              accent="ZONE."
              description="Four ways to play. One place to belong."
            />
            <span className="section-side">
              EVERY SETUP. A NEW EXPERIENCE. <ArrowDownDecoration />
            </span>
          </div>
          <div className="zone-grid">
            {zoneCards.map((z, i) => (
              <article className="zone-card" key={z.name}>
                <div className="zone-image-wrap">
                  <img
                    src={z.image}
                    alt={z.name + " at NEXUS ARENA"}
                    width={896}
                    height={504}
                    loading="lazy"
                  />
                  <span className="zone-tag">
                    <z.Icon size={13} /> {z.tag}
                  </span>
                  <span className="zone-number">0{i + 1}</span>
                </div>
                <div className="zone-copy">
                  <p className="mini-label">{z.label}</p>
                  <h3>{z.name}</h3>
                  <p>{z.description}</p>
                  <a href="#booking" onClick={() => selectBooking(z.name)} className="text-link">
                    EXPLORE ZONE <ArrowUpRight size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="games-section" id="games">
          <div className="container section">
            <div className="section-top">
              <SectionTitle
                number="02"
                eyebrow="THE GAMES YOU LIVE FOR"
                title="ALL THE HITS."
                accent="ALL THE HYPE."
                description="From clutch moments to open-world adventures. Your next obsession is here."
              />
              <span className="library-label">
                <Gamepad2 size={16} /> THE PLAYLIST
              </span>
            </div>
            <div className="games-grid">
              {games.map((g) => (
                <button
                  className="game-card"
                  key={g.name}
                  onClick={() => setActiveGame(g)}
                  aria-label={"Explore " + g.name}
                >
                  <img
                    src={g.image}
                    alt={g.name + " artwork"}
                    width={600}
                    height={900}
                    loading="lazy"
                  />
                  <span className="game-shade" />
                  <span className="game-info">
                    <span>{g.genre}</span>
                    <strong>{g.name}</strong>
                  </span>
                  <span className="game-arrow">
                    <ArrowUpRight size={18} />
                  </span>
                </button>
              ))}
            </div>
            <p className="games-note">
              Iconic games. Endless possibilities. <span>Game availability may vary by zone.</span>
            </p>
          </div>
        </section>
        <section className="section container pricing-section" id="pricing">
          <SectionTitle
            number="03"
            eyebrow="BIG PLAYS. FAIR PRICES."
            title="MORE GAME."
            accent="LESS SPEND."
            description="Pick your pace. Bring your A-game. We’ll bring the setup."
          />
          <p className="sample-prices">
            <span /> SAMPLE PRICES · Editable by the owner
          </p>
          <div className="pricing-grid">
            {plans.map((p, i) => (
              <article className={"price-card " + (i === 1 ? "featured-price" : "")} key={p.name}>
                {i === 1 && (
                  <span className="popular-badge">
                    <Zap size={12} /> THE GAMER’S CHOICE
                  </span>
                )}
                <span className="plan-index">
                  0{i + 1} / {i === 0 ? "DROP IN" : i === 1 ? "LOCK IN" : "GO ALL IN"}
                </span>
                <h3>{p.name}</h3>
                <p>{p.caption}</p>
                <div className="price">
                  ₹{p.price}
                  <span>/ {p.hours === 1 ? "hour" : `${p.hours} hours`}</span>
                </div>
                <div className="price-divider" />
                <ul>
                  <li>
                    <Check size={16} /> {p.hours} {p.hours === 1 ? "hour" : "hours"} of gaming time
                  </li>
                  <li>
                    <Check size={16} /> Choose your gaming zone
                  </li>
                  <li>
                    <Check size={16} /> Premium gaming setup
                  </li>
                  <li>
                    <Check size={16} /> Bring your competitive spirit
                  </li>
                </ul>
                <a
                  href="#booking"
                  onClick={() => selectBooking(undefined, p.hours)}
                  className={"button " + (i === 1 ? "button-orange" : "button-outline")}
                >
                  BOOK NOW <ArrowUpRight size={17} />
                </a>
              </article>
            ))}
          </div>
          <p className="pricing-note">
            <ShieldCheck size={14} /> Demo packages only. No real reservation or payment is
            processed.
          </p>
        </section>
        <section className="about-section" id="about">
          <div className="container section">
            <div className="section-top">
              <SectionTitle
                number="04"
                eyebrow="THE NEXUS DIFFERENCE"
                title="NOT YOUR AVERAGE"
                accent="GAMING SPOT."
                description="Every detail is built around one thing: a better way to play."
              />
              <span className="about-slogan">
                LESS LAG.
                <br />
                <span>MORE LEGENDS.</span>
              </span>
            </div>
            <div className="perks-grid">
              {perks.map((p) => (
                <article className="perk-card" key={p.title}>
                  <p.Icon size={25} strokeWidth={1.5} />
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="booking" className="section container booking-section">
          <div className="booking-intro">
            <SectionTitle
              number="05"
              eyebrow="YOUR NEXT SESSION STARTS HERE"
              title="LESS WAITING."
              accent="MORE PLAYING."
            />
            <p>
              Pick your zone. Call your squad.
              <br />
              Make your next gaming night a great one.
            </p>
            <div className="booking-promise">
              <Clock3 size={21} />
              <div>
                <strong>Your time. Your game.</strong>
                <span>Choose the session that suits your style.</span>
              </div>
            </div>
            <div className="booking-promise">
              <ShieldCheck size={21} />
              <div>
                <strong>Try the demo, stress-free.</strong>
                <span>No payments. No real reservations.</span>
              </div>
            </div>
            <div className="demo-notice">
              <span className="mini-label">A LITTLE HEADS-UP</span>
              <p>
                This is a demo booking experience. Details are saved securely, but no live slot is
                reserved or sent to the arena.
              </p>
            </div>
          </div>
          <div className="booking-panel">
            {confirmation ? (
              <div className="booking-success" role="status">
                <CheckCircle2 size={46} />
                <span className="eyebrow">YOU’RE ALL SET — FOR THE DEMO</span>
                <h3>Demo booking saved!</h3>
                <p>Hey {confirmation.data.customer_name}, your demo session details are saved.</p>
                <dl>
                  <div>
                    <dt>Zone</dt>
                    <dd>{confirmation.data.zone}</dd>
                  </div>
                  <div>
                    <dt>Date & time</dt>
                    <dd>
                      {confirmation.data.session_date} · {confirmation.data.time_slot} IST
                    </dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{confirmation.data.duration} hours</dd>
                  </div>
                  <div>
                    <dt>Reference</dt>
                    <dd>{confirmation.id.slice(0, 8).toUpperCase()}</dd>
                  </div>
                </dl>
                <p className="success-note">
                  This is not a confirmed reservation. No payment was taken.
                </p>
                <button className="button button-outline" onClick={() => setConfirmation(null)}>
                  TRY ANOTHER SESSION <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={submitBooking}>
                <div className="form-heading">
                  <Gamepad2 size={22} />
                  <h3>BOOK YOUR SESSION</h3>
                  <span>DEMO</span>
                </div>
                <div className="form-grid">
                  <label>
                    Your name
                    <input
                      name="customer_name"
                      placeholder="What should we call you?"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      placeholder="Your mobile number"
                      autoComplete="tel"
                      required
                      maxLength={18}
                    />
                  </label>
                  <label className="full-field">
                    Gaming zone
                    <select value={zone} onChange={(e) => setZone(e.target.value)}>
                      {zones.map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Session date
                    <input
                      name="session_date"
                      type="date"
                      required
                      min={
                        hydrated
                          ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
                              new Date(),
                            )
                          : undefined
                      }
                    />
                  </label>
                  <label>
                    Time slot <span className="label-note">(IST)</span>
                    <select name="time_slot" defaultValue="18:00">
                      {slots.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="full-field">
                    Session duration
                    <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                      {plans.map((p) => (
                        <option key={p.hours} value={p.hours}>
                          {p.hours} {p.hours === 1 ? "hour" : "hours"} — {p.name} · ₹{p.price}{" "}
                          (sample)
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  className="button button-orange confirm-button"
                  type="submit"
                  disabled={!hydrated || mutation.isPending}
                >
                  {mutation.isPending ? "SAVING YOUR DEMO…" : "CONFIRM DEMO BOOKING"}{" "}
                  <ArrowUpRight size={19} />
                </button>
                <p className="form-fineprint">
                  <ShieldCheck size={12} /> Demo only. No payment required.
                </p>
              </form>
            )}
          </div>
        </section>
        <section className="community-section">
          <img
            src={vip.url}
            alt="Private gaming lounge ready for a squad gaming night"
            width={896}
            height={504}
            loading="lazy"
          />
          <div className="community-shade" />
          <div className="container community-content">
            <span className="eyebrow">
              <Users size={15} /> FIND YOUR SQUAD
            </span>
            <h2>
              MORE THAN A GAME.
              <br />
              <span>IT’S A COMMUNITY.</span>
            </h2>
            <p>
              The clutch plays. The friendly rivalries. The post-game stories.
              <br />
              Find your people. Make every session count.
            </p>
            <button className="button button-purple" onClick={() => setCommunityOpen(true)}>
              <Users size={17} /> JOIN OUR COMMUNITY <ArrowUpRight size={18} />
            </button>
            <span className="community-footnote">GOOD GAMES. GREAT PEOPLE. ONLY AT NEXUS.</span>
          </div>
          <span className="community-orbit orbit-one" aria-hidden="true" />
          <span className="community-orbit orbit-two" aria-hidden="true" />
        </section>
      </main>
      <footer className="site-footer container">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>
              Your ultimate gaming destination.
              <br />
              Play harder. Compete smarter. Level up.
            </p>
            <div className="social-links">
              <button aria-label="Instagram information" onClick={() => setCommunityOpen(true)}>
                <Instagram size={18} />
              </button>
              <button aria-label="YouTube information" onClick={() => setCommunityOpen(true)}>
                <Youtube size={19} />
              </button>
              <button
                aria-label="Gaming community information"
                onClick={() => setCommunityOpen(true)}
              >
                <Gamepad2 size={19} />
              </button>
            </div>
          </div>
          <div>
            <h3>QUICK LINKS</h3>
            {navItems.slice(1).map((n) => (
              <a href={n.href} key={n.name}>
                {n.name}
              </a>
            ))}
          </div>
          <div>
            <h3>LET’S PLAY</h3>
            <a href="#booking">Book your slot</a>
            <a href="#zones">Find your zone</a>
            <button className="footer-text-button" onClick={() => setCommunityOpen(true)}>
              Join the community
            </button>
          </div>
          <div className="contact-placeholder">
            <h3>FIND THE ARENA</h3>
            <p>Location coming soon</p>
            <p>Contact details to be added</p>
            <span>OWNER DETAILS PENDING</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getUTCFullYear()} NEXUS ARENA. All rights reserved.</span>
          <span>
            BUILT FOR THE LOVE OF THE GAME. <span className="footer-spark">✦</span>
          </span>
          <a href="#home" aria-label="Back to top">
            BACK TO TOP <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>
      <Dialog.Root
        open={activeGame !== null}
        onOpenChange={(open) => {
          if (!open) setActiveGame(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="modal-backdrop" />
          <Dialog.Content className="info-modal dialog-position">
            {activeGame && (
              <>
                <Dialog.Close className="modal-close" aria-label="Close game details">
                  <X />
                </Dialog.Close>
                <img
                  src={activeGame.image}
                  alt={activeGame.name + " artwork"}
                  width={600}
                  height={900}
                />
                <div className="modal-copy">
                  <span className="eyebrow">{activeGame.genre}</span>
                  <Dialog.Title asChild>
                    <h2>{activeGame.name}</h2>
                  </Dialog.Title>
                  <Dialog.Description asChild>
                    <p>{activeGame.description}</p>
                  </Dialog.Description>
                  <p className="modal-note">
                    Availability may vary by zone. Explore a demo session to find your setup.
                  </p>
                  <a
                    className="button button-orange"
                    href="#booking"
                    onClick={() => setActiveGame(null)}
                  >
                    PICK YOUR SESSION <ArrowUpRight size={16} />
                  </a>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={communityOpen} onOpenChange={setCommunityOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="modal-backdrop" />
          <Dialog.Content className="community-modal dialog-position">
            <Dialog.Close className="modal-close" aria-label="Close community information">
              <X />
            </Dialog.Close>
            <Users size={42} />
            <span className="eyebrow">YOUR SQUAD IS NEXT</span>
            <Dialog.Title asChild>
              <h2>THE COMMUNITY IS COMING.</h2>
            </Dialog.Title>
            <Dialog.Description asChild>
              <p>
                Our community and social links aren’t available yet. Check back when the arena owner
                adds the official invite.
              </p>
            </Dialog.Description>
            <Dialog.Close className="button button-purple">
              GOT IT <Check size={16} />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
function ArrowDownDecoration() {
  return <ArrowUpRight size={18} />;
}
