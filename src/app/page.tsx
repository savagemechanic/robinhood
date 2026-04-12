"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  Target,
  TrendingUp,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════
   Hooks & Primitives
   ═══════════════════════════════════════════════════════════ */

function useInView(ref: RefObject<HTMLElement | null>, threshold = 0.1) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return visible;
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Navigation
   ═══════════════════════════════════════════════════════════ */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();
  const isSignedIn = !!session?.user;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/50 bg-background/80 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <TrendingUp className="size-4 text-primary" />
          </div>
          <span className="font-semibold tracking-tight">Robinhood</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a
            href="#features"
            className="hover:text-foreground transition-colors"
          >
            Features
          </a>
          <a
            href="#preview"
            className="hover:text-foreground transition-colors"
          >
            Preview
          </a>
          <a
            href="#open-source"
            className="hover:text-foreground transition-colors"
          >
            Open Source
          </a>
        </div>

        <div className="flex items-center gap-3">
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════════
   Hero
   ═══════════════════════════════════════════════════════════ */

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* ── Background layers ── */}
      <div className="absolute inset-0 landing-grid opacity-[0.03]" />
      <div className="absolute inset-0 noise-overlay" />

      {/* Animated chart line */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient
            id="chart-stroke"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop
              offset="0%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0"
            />
            <stop
              offset="15%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0.35"
            />
            <stop
              offset="85%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0.35"
            />
            <stop
              offset="100%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0"
            />
          </linearGradient>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0.06"
            />
            <stop
              offset="100%"
              stopColor="oklch(0.72 0.19 163)"
              stopOpacity="0"
            />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Fill area */}
        <path
          d="M0,650 C120,630 240,610 360,580 C480,550 540,580 660,520 C780,460 840,490 960,440 C1080,380 1140,410 1260,340 C1320,300 1380,310 1440,280 L1440,900 L0,900 Z"
          fill="url(#chart-fill)"
          className="animate-fade-in"
          style={{ animationDelay: "2s" }}
        />

        {/* Chart line */}
        <path
          d="M0,650 C120,630 240,610 360,580 C480,550 540,580 660,520 C780,460 840,490 960,440 C1080,380 1140,410 1260,340 C1320,300 1380,310 1440,280"
          fill="none"
          stroke="url(#chart-stroke)"
          strokeWidth="1.5"
          filter="url(#glow)"
          className="animate-draw-chart"
        />
      </svg>

      {/* Radial glow */}
      <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[oklch(0.72_0.19_163_/_0.04)] rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />

      {/* ── Content ── */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Badge */}
        <div
          className="animate-fade-up"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-primary/[0.07] text-primary text-xs font-medium tracking-[0.15em] uppercase border border-primary/[0.12] mb-12">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Open Source Trading Journal
          </span>
        </div>

        {/* Headline */}
        <h1 className="tracking-tight leading-[0.88] mb-10">
          <span
            className="block font-display text-[3.25rem] sm:text-7xl md:text-8xl lg:text-[6.75rem] text-foreground animate-fade-up"
            style={{ animationDelay: "0.25s" }}
          >
            Master your
          </span>
          <span
            className="block font-display italic text-[3.25rem] sm:text-7xl md:text-8xl lg:text-[6.75rem] mt-1 text-transparent bg-clip-text bg-gradient-to-r from-primary via-[oklch(0.78_0.16_145)] to-primary animate-fade-up animate-shimmer"
            style={{ animationDelay: "0.45s" }}
          >
            edge.
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-14 leading-relaxed animate-fade-up"
          style={{ animationDelay: "0.65s" }}
        >
          The open-source trading journal built for traders who take their craft
          seriously. Import trades, analyze performance, journal your process,
          and compound real edge.
        </p>

        {/* CTAs */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up"
          style={{ animationDelay: "0.85s" }}
        >
          <Link
            href="/register"
            className="h-12 px-7 rounded-xl bg-primary text-primary-foreground font-medium flex items-center gap-2 hover:brightness-110 transition-all duration-300 hover:shadow-[0_0_32px_oklch(0.72_0.19_163_/_0.3)]"
          >
            Start Free
            <ChevronRight className="size-4" />
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-7 rounded-xl border border-border/60 bg-card/40 text-foreground font-medium flex items-center gap-2.5 hover:bg-card/70 hover:border-border transition-all duration-300"
          >
            <GithubIcon className="size-4" />
            View Source
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-fade-up"
        style={{ animationDelay: "1.4s" }}
      >
        <div className="w-5 h-8 rounded-full border border-border/40 flex justify-center pt-1.5">
          <div className="w-1 h-2.5 rounded-full bg-muted-foreground/40 animate-scroll-dot" />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Principles Strip
   ═══════════════════════════════════════════════════════════ */

function Principles() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);

  const items = [
    { label: "100% Free", desc: "No hidden costs, no premium tiers" },
    { label: "Open Source", desc: "MIT licensed — fork it, own it" },
    { label: "Zero Lock-in", desc: "Export everything, any time" },
    { label: "Privacy First", desc: "Self-host it, your data stays yours" },
  ];

  return (
    <section
      ref={ref}
      className="relative border-y border-border/40 bg-card/20"
    >
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-16">
          {items.map((item, i) => (
            <div
              key={item.label}
              className={`text-center transition-all duration-700 ease-out ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"
              }`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <div className="text-lg font-semibold text-foreground mb-1.5">
                {item.label}
              </div>
              <div className="text-sm text-muted-foreground leading-relaxed">
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Features
   ═══════════════════════════════════════════════════════════ */

function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);

  const features = [
    {
      icon: TrendingUp,
      title: "Import & Track",
      desc: "Import from any broker via CSV. Automatic P&L calculation, multi-account support, and every execution timestamped to the second.",
      accent: "from-primary/20 to-primary/5",
    },
    {
      icon: BarChart3,
      title: "Analyze",
      desc: "Win rate, profit factor, R-multiples, drawdown curves, time-of-day analysis. The numbers that actually move the needle.",
      accent: "from-[oklch(0.74_0.15_85_/_0.2)] to-[oklch(0.74_0.15_85_/_0.05)]",
    },
    {
      icon: BookOpen,
      title: "Journal",
      desc: "Daily entries with rich text. Capture your mental state, market reads, and lessons before they fade into noise.",
      accent: "from-[oklch(0.65_0.16_250_/_0.2)] to-[oklch(0.65_0.16_250_/_0.05)]",
    },
    {
      icon: Target,
      title: "Playbooks",
      desc: "Define your setups. Tag every trade. See which playbooks print and which ones bleed — with real data, not gut feel.",
      accent: "from-[oklch(0.7_0.14_330_/_0.2)] to-[oklch(0.7_0.14_330_/_0.05)]",
    },
  ];

  return (
    <section id="features" ref={ref} className="py-28 md:py-36 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16 md:mb-20">
          <Reveal>
            <h2 className="font-display text-4xl md:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.05] mb-5">
              Everything you need.
              <br />
              <span className="text-muted-foreground">Nothing you don&apos;t.</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Four pillars of deliberate trading practice — each designed to
              compound your edge over hundreds of trades.
            </p>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-2 gap-4 md:gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`group relative p-7 md:p-9 rounded-2xl border border-border/40 bg-card/25 hover:bg-card/50 hover:border-primary/15 transition-all duration-500 overflow-hidden ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{
                transitionDelay: `${200 + i * 120}ms`,
                transitionDuration: "700ms",
              }}
            >
              {/* Subtle gradient hover glow */}
              <div
                className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${f.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />

              <div className="relative">
                <div className="w-11 h-11 rounded-xl bg-primary/[0.08] border border-primary/[0.12] flex items-center justify-center mb-6">
                  <f.icon className="size-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-3 tracking-tight">
                  {f.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Dashboard Preview
   ═══════════════════════════════════════════════════════════ */

function DashboardPreview() {
  const stats = [
    { label: "Win Rate", value: "67.3%", color: "text-profit" },
    { label: "Avg Winner", value: "+2.1R", color: "text-profit" },
    { label: "Profit Factor", value: "1.84", color: "text-foreground" },
    {
      label: "Robinhood Score",
      value: "78",
      suffix: "/100",
      color: "text-primary",
    },
  ];

  const trades = [
    { symbol: "AAPL", side: "Long" as const, pnl: "+$342", r: "+1.8R", win: true },
    { symbol: "TSLA", side: "Short" as const, pnl: "+$156", r: "+0.9R", win: true },
    { symbol: "NVDA", side: "Long" as const, pnl: "-$203", r: "-1.0R", win: false },
    { symbol: "META", side: "Long" as const, pnl: "+$489", r: "+2.4R", win: true },
  ];

  return (
    <section id="preview" className="py-28 md:py-36 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="text-center mb-16 md:mb-20">
            <h2 className="font-display text-4xl md:text-5xl lg:text-[3.5rem] tracking-tight mb-5">
              Your cockpit.
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
              A single view of everything that matters. No noise, no clutter —
              just the signal.
            </p>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="relative max-w-5xl mx-auto">
            {/* Ambient glow */}
            <div className="absolute -inset-6 bg-gradient-to-b from-primary/[0.04] via-primary/[0.02] to-transparent rounded-3xl blur-3xl pointer-events-none" />

            {/* Dashboard card */}
            <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/20">
              {/* Title bar */}
              <div className="flex items-center gap-2.5 px-6 py-3.5 border-b border-border/30 bg-card/40">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-loss/70" />
                  <div className="w-3 h-3 rounded-full bg-[oklch(0.74_0.15_85_/_0.7)]" />
                  <div className="w-3 h-3 rounded-full bg-profit/70" />
                </div>
                <span className="ml-3 text-xs text-muted-foreground font-mono tracking-wide">
                  Performance Overview — April 2026
                </span>
              </div>

              {/* Dashboard content */}
              <div className="p-6 md:p-8 lg:p-10">
                {/* Equity curve header */}
                <div className="flex items-baseline justify-between mb-5">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1.5 tracking-wide">
                      Equity Curve
                    </div>
                    <div className="text-3xl font-mono font-semibold text-profit tracking-tight">
                      +$12,847
                      <span className="text-lg opacity-60">.32</span>
                    </div>
                  </div>
                  <div className="text-sm text-profit font-mono bg-profit/[0.08] px-3 py-1 rounded-lg">
                    +23.4% MTD
                  </div>
                </div>

                {/* SVG equity curve */}
                <div className="mb-10">
                  <svg
                    viewBox="0 0 800 160"
                    className="w-full h-36 md:h-44"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient
                        id="eq-fill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="oklch(0.72 0.19 163)"
                          stopOpacity="0.15"
                        />
                        <stop
                          offset="100%"
                          stopColor="oklch(0.72 0.19 163)"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    {[32, 64, 96, 128].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="800"
                        y2={y}
                        stroke="oklch(0.28 0.015 260)"
                        strokeWidth="0.5"
                        strokeDasharray="6,6"
                      />
                    ))}
                    {/* Fill */}
                    <path
                      d="M0,128 C40,122 80,118 120,108 C160,112 200,102 240,92 C280,96 320,82 360,76 C400,70 440,60 480,54 C520,48 560,56 600,42 C640,36 680,40 720,30 C760,24 780,22 800,16 L800,160 L0,160 Z"
                      fill="url(#eq-fill)"
                    />
                    {/* Line */}
                    <path
                      d="M0,128 C40,122 80,118 120,108 C160,112 200,102 240,92 C280,96 320,82 360,76 C400,70 440,60 480,54 C520,48 560,56 600,42 C640,36 680,40 720,30 C760,24 780,22 800,16"
                      fill="none"
                      stroke="oklch(0.72 0.19 163)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Current dot */}
                    <circle
                      cx="800"
                      cy="16"
                      r="3.5"
                      fill="oklch(0.72 0.19 163)"
                    />
                    <circle
                      cx="800"
                      cy="16"
                      r="7"
                      fill="oklch(0.72 0.19 163)"
                      fillOpacity="0.15"
                    />
                  </svg>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-10">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="p-4 md:p-5 rounded-xl bg-background/40 border border-border/25"
                    >
                      <div className="text-[0.7rem] text-muted-foreground mb-2 tracking-widest uppercase">
                        {s.label}
                      </div>
                      <div
                        className={`text-xl md:text-2xl font-mono font-semibold ${s.color}`}
                      >
                        {s.value}
                        {"suffix" in s && s.suffix && (
                          <span className="text-sm text-muted-foreground/60">
                            {s.suffix}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent trades */}
                <div>
                  <div className="text-[0.7rem] text-muted-foreground mb-3 tracking-widest uppercase">
                    Recent Trades
                  </div>
                  <div className="space-y-1.5">
                    {trades.map((t) => (
                      <div
                        key={t.symbol}
                        className="flex items-center justify-between py-3 px-4 md:px-5 rounded-xl bg-background/25 border border-border/15"
                      >
                        <div className="flex items-center gap-4">
                          <span className="font-mono font-semibold text-sm w-12">
                            {t.symbol}
                          </span>
                          <span
                            className={`text-[0.7rem] px-2.5 py-0.5 rounded-md font-medium tracking-wide ${
                              t.side === "Long"
                                ? "bg-primary/[0.08] text-primary"
                                : "bg-[oklch(0.65_0.16_250_/_0.12)] text-[oklch(0.7_0.14_250)]"
                            }`}
                          >
                            {t.side}
                          </span>
                        </div>
                        <div className="flex items-center gap-5 md:gap-8">
                          <span
                            className={`font-mono text-sm ${
                              t.win ? "text-profit" : "text-loss"
                            }`}
                          >
                            {t.pnl}
                          </span>
                          <span
                            className={`font-mono text-sm hidden sm:block ${
                              t.win ? "text-profit" : "text-loss"
                            }`}
                          >
                            {t.r}
                          </span>
                          <div
                            className={`w-2 h-2 rounded-full ${
                              t.win ? "bg-profit" : "bg-loss"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Open Source
   ═══════════════════════════════════════════════════════════ */

function OpenSource() {
  const stack = [
    "Next.js 16",
    "TypeScript",
    "Drizzle ORM",
    "Neon Postgres",
    "shadcn/ui",
    "Tailwind CSS",
  ];

  return (
    <section
      id="open-source"
      className="py-28 md:py-36 px-6 border-y border-border/40 bg-card/15"
    >
      <div className="max-w-4xl mx-auto text-center">
        <Reveal>
          <div className="w-16 h-16 rounded-2xl bg-primary/[0.07] border border-primary/[0.1] flex items-center justify-center mx-auto mb-10">
            <GithubIcon className="size-7 text-primary" />
          </div>
        </Reveal>

        <Reveal delay={100}>
          <h2 className="font-display text-4xl md:text-5xl lg:text-[3.5rem] tracking-tight mb-6">
            Built in the open.
          </h2>
        </Reveal>

        <Reveal delay={200}>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-14 leading-relaxed">
            Robinhood is MIT-licensed and community-driven. No vendor lock-in.
            No telemetry. No compromises. Fork it, self-host it, make it yours.
          </p>
        </Reveal>

        <Reveal delay={300}>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
            {stack.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-lg bg-card/60 border border-border/40 text-sm text-muted-foreground font-mono tracking-tight"
              >
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal delay={400}>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 h-12 px-7 rounded-xl border border-border/60 bg-card/40 text-foreground font-medium hover:bg-card/70 hover:border-primary/20 transition-all duration-300 hover:shadow-[0_0_40px_oklch(0.72_0.19_163_/_0.06)]"
          >
            <GithubIcon className="size-4" />
            Star on GitHub
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Final CTA
   ═══════════════════════════════════════════════════════════ */

function FinalCTA() {
  return (
    <section className="py-28 md:py-40 px-6 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[oklch(0.72_0.19_163_/_0.03)] rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto text-center">
        <Reveal>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.05] mb-7">
            Stop losing edge
            <br />
            <span className="text-muted-foreground">to forgetting.</span>
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-14 leading-relaxed">
            Every trade you don&apos;t journal is a lesson lost. Start building your
            trading memory today — it&apos;s free, forever.
          </p>
        </Reveal>

        <Reveal delay={200}>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 h-13 px-9 rounded-xl bg-primary text-primary-foreground font-medium text-lg hover:brightness-110 transition-all duration-300 hover:shadow-[0_0_40px_oklch(0.72_0.19_163_/_0.35)]"
          >
            Create Account
            <ChevronRight className="size-5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   Footer
   ═══════════════════════════════════════════════════════════ */

function Footer() {
  return (
    <footer className="border-t border-border/30 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-primary/[0.08] border border-primary/[0.1] flex items-center justify-center">
            <TrendingUp className="size-3 text-primary" />
          </div>
          <span className="tracking-tight">Robinhood</span>
          <span className="text-border/80 mx-1">/</span>
          <span className="text-muted-foreground/60">
            Open source trading journal
          </span>
        </div>

        <div className="flex items-center gap-6">
          <span className="text-muted-foreground/60">MIT License</span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <GithubIcon className="size-3.5" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════
   Page
   ═══════════════════════════════════════════════════════════ */

export default function LandingPage() {
  return (
    <div className="relative min-h-screen">
      <Nav />
      <Hero />
      <Principles />
      <Features />
      <DashboardPreview />
      <OpenSource />
      <FinalCTA />
      <Footer />
    </div>
  );
}
