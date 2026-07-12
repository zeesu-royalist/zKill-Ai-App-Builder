"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { CheckoutButton } from "@clerk/nextjs/experimental";
import {
  ArrowRight,
  Sparkles,
  ChevronDown,
  Check,
  Zap,
  Eye,
  Code2,
  Package,
  ImageIcon,
  Bot,
  Download,
  Globe,
  MessageSquare,
  Star,
  Cpu,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/lib/constants";
import {
  VioletTitle,
  GradientTitle,
  SectionLabel,
  SectionHeading,
  WhiteTitle,
} from "@/components/reusables";
import PixelBlast from "@/components/PixelBlast";

/* ─── Static data ──────────────────────────────────────────────────────────── */

const PLACEHOLDERS = [
  "A real-time analytics dashboard with charts and dark mode…",
  "A kanban board with drag-and-drop and smooth animations…",
  "A crypto portfolio tracker with live price data…",
  "A markdown notes app with instant live preview…",
  "A habit tracker with streaks, heatmaps and daily goals…",
  "An e-commerce product page with cart and filters…",
];

const SUGGESTIONS = [
  "Spotify stats dashboard",
  "Kanban with drag & drop",
  "Weather app",
  "Finance tracker",
  "Recipe finder",
  "Pomodoro timer",
];

const FEATURES = [
  {
    icon: Cpu,
    label: "Instant AI Generation",
    desc: "Describe your idea in plain English. Our model writes production-ready React + Tailwind code in under 20 seconds.",
    color: "violet",
  },
  {
    icon: Eye,
    label: "Live Browser Preview",
    desc: "Your app renders instantly via Sandpack — no installs, no build step. See changes as you iterate in real time.",
    color: "cyan",
  },
  {
    icon: Code2,
    label: "Full Source Explorer",
    desc: "Browse every file the AI generates. Inspect, understand, and copy any part of your codebase — completely open.",
    color: "violet",
  },
  {
    icon: Package,
    label: "Smart Dependency Resolver",
    desc: "AI picks the perfect npm packages for your project and validates them against the registry — no hallucinations.",
    color: "cyan",
  },
  {
    icon: Bot,
    label: "One-Click Error Recovery",
    desc: "Preview throwing errors? Hit Fix with AI and the model diagnoses the runtime error and patches the code automatically.",
    color: "violet",
  },
  {
    icon: ImageIcon,
    label: "Vision-Aware Prompts",
    desc: "Attach screenshots or wireframes to your prompt. The AI reads your design and generates pixel-matching code.",
    color: "cyan",
  },
];

const STEPS = [
  {
    number: "01",
    icon: MessageSquare,
    label: "Describe your vision",
    desc: "Type a natural-language prompt or paste a screenshot. No technical knowledge required.",
  },
  {
    number: "02",
    icon: Cpu,
    label: "AI architects the code",
    desc: "Our model plans the component structure, picks dependencies, and writes clean, typed React code.",
  },
  {
    number: "03",
    icon: Eye,
    label: "Preview and refine",
    desc: "Your app renders live instantly. Keep the conversation going — the AI remembers every message.",
  },
  {
    number: "04",
    icon: Download,
    label: "Export and deploy",
    desc: "Download a clean ZIP, open in CodeSandbox, or copy the source and ship to your hosting of choice.",
  },
];

const STATS = [
  { value: "12,400+", label: "Apps Generated" },
  { value: "18s", label: "Avg Build Time" },
  { value: "150+", label: "npm Packages" },
];

const TESTIMONIALS = [
  {
    quote: "I prototyped a full dashboard in 4 minutes. My client thought I had a team of 5 engineers.",
    author: "MD Aman.",
    role: "Freelance Developer",
    rating: 5,
  },
  {
    quote: "zKill cuts my POC time from days to minutes. The AI actually understands complex data structures.",
    author: "Pragati.",
    role: "Senior Engineer @ Stripe",
    rating: 5,
  },
  {
    quote: "The live preview alone is worth it. No setup, no friction — just ideas turning into running apps.",
    author: "Ilma.",
    role: "Product Designer",
    rating: 5,
  },
  {
    quote: "I used it to demo a feature idea to stakeholders. They thought it was production code. It basically was.",
    author: "Rohit Kumar.",
    role: "Startup Founder",
    rating: 5,
  },
  {
    quote: "The image-to-code feature is insane. I attach a Figma screenshot and get real components back.",
    author: "Samira.",
    role: "UI Engineer",
    rating: 5,
  },
];

const FAQS = [
  {
    q: "What kind of apps can zKill build?",
    a: "zKill generates React + Tailwind single-page applications. Dashboards, landing pages, CRUD tools, data visualizations, games, utilities — anything that runs in the browser without a server.",
  },
  {
    q: "Do I need to know how to code?",
    a: "Not at all. Just describe what you want in plain English. That said, developers love zKill too — it dramatically accelerates prototyping and scaffolding.",
  },
  {
    q: "Can I export the generated code?",
    a: "Yes. Every app can be exported as a clean ZIP you can open locally, push to GitHub, or deploy anywhere. The code is yours.",
  },
  {
    q: "What is a credit?",
    a: "One credit equals one AI generation — either a new app or a modification to an existing one. Free accounts get 10 credits on sign up.",
  },
  {
    q: "What is the Enhance with Agent feature?",
    a: 'Pro users unlock "Enhance with Agent" — a more powerful Cline-based AI that makes targeted, surgical improvements to specific files using your natural-language instructions.',
  },
  {
    q: "Is my generated code private?",
    a: "Yes. Your workspaces and generated code are tied to your account and are never shared publicly.",
  },
];

/* ─── AI Visual Component ──────────────────────────────────────────────────── */

function AIVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    let rafId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = ((e.clientX - cx) / rect.width) * 18;
      targetY = ((e.clientY - cy) / rect.height) * -18;
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      inner.style.transform = `perspective(900px) rotateY(${currentX}deg) rotateX(${currentY}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMove);
    container.addEventListener("mouseleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      container.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  /* Orbiting node positions */
  const nodes = [
    { angle: 0, radius: 130, size: 8, color: "#7c3aed", delay: 0 },
    { angle: 72, radius: 130, size: 6, color: "#06b6d4", delay: 0.4 },
    { angle: 144, radius: 130, size: 10, color: "#a855f7", delay: 0.8 },
    { angle: 216, radius: 130, size: 7, color: "#d946ef", delay: 1.2 },
    { angle: 288, radius: 130, size: 5, color: "#06b6d4", delay: 1.6 },
    { angle: 36, radius: 190, size: 5, color: "#6d28d9", delay: 0.2 },
    { angle: 108, radius: 190, size: 7, color: "#0891b2", delay: 0.7 },
    { angle: 180, radius: 190, size: 6, color: "#9333ea", delay: 1.1 },
    { angle: 252, radius: 190, size: 4, color: "#c026d3", delay: 1.5 },
    { angle: 324, radius: 190, size: 8, color: "#7c3aed", delay: 1.9 },
  ];

  return (
    <div
      ref={containerRef}
      className="relative hidden lg:flex items-center justify-center"
      style={{ height: 500 }}
    >
      {/* Ambient glow behind the orb */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-96 w-96 rounded-full bg-violet-600/10 blur-[80px]" />
        <div className="absolute h-64 w-64 rounded-full bg-cyan-500/8 blur-[60px]" />
      </div>

      {/* Parallax inner wrapper */}
      <div ref={innerRef} className="relative" style={{ willChange: "transform" }}>

        {/* Outer dashed orbit ring */}
        <svg
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ animation: "spin 32s linear infinite", width: 420, height: 420 }}
          viewBox="0 0 420 420"
        >
          <circle
            cx="210" cy="210" r="192"
            fill="none"
            stroke="url(#orbitGrad1)"
            strokeWidth="1"
            strokeDasharray="6 10"
            opacity="0.4"
          />
          <defs>
            <linearGradient id="orbitGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.8" />
            </linearGradient>
          </defs>
        </svg>

        {/* Inner orbit ring */}
        <svg
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ animation: "spin 20s linear infinite reverse", width: 290, height: 290 }}
          viewBox="0 0 290 290"
        >
          <circle
            cx="145" cy="145" r="133"
            fill="none"
            stroke="url(#orbitGrad2)"
            strokeWidth="1"
            strokeDasharray="4 14"
            opacity="0.35"
          />
          <defs>
            <linearGradient id="orbitGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.5" />
            </linearGradient>
          </defs>
        </svg>

        {/* Orbiting nodes */}
        {nodes.map((node, i) => {
          const rad = (node.angle * Math.PI) / 180;
          const x = Math.cos(rad) * node.radius;
          const y = Math.sin(rad) * node.radius;
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                width: node.size,
                height: node.size,
                background: node.color,
                transform: "translate(-50%, -50%)",
                boxShadow: `0 0 ${node.size * 3}px ${node.color}88`,
                animation: `float ${3 + i * 0.3}s ease-in-out infinite alternate`,
                animationDelay: `${node.delay}s`,
              }}
            />
          );
        })}

        {/* Circuit lines (SVG paths connecting center to nodes) */}
        <svg
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: 420, height: 420, overflow: "visible" }}
        >
          {[
            { x2: 130, y2: 0 },
            { x2: 40, y2: -124 },
            { x2: -124, y2: -40 },
            { x2: -40, y2: 124 },
            { x2: 80, y2: 100 },
          ].map((line, i) => (
            <line
              key={i}
              x1="210" y1="210"
              x2={210 + line.x2} y2={210 + line.y2}
              stroke="url(#lineGrad)"
              strokeWidth="0.8"
              opacity="0.25"
              strokeDasharray="4 6"
            />
          ))}
          <defs>
            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>

        {/* Core orb */}
        <div
          className="relative flex h-36 w-36 items-center justify-center rounded-full"
          style={{
            background: "radial-gradient(circle at 35% 35%, #a855f7, #7c3aed 40%, #4c1d95 75%, #1e0940)",
            boxShadow: "0 0 60px rgba(124,58,237,0.5), 0 0 120px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.15)",
          }}
        >
          {/* Inner shine */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.18) 0%, transparent 55%)",
            }}
          />


          {/* Pulsing ring 1 */}
          <div
            className="absolute rounded-full border border-violet-400/30"
            style={{
              inset: -20,
              animation: "ping 2.5s cubic-bezier(0,0,0.2,1) infinite",
            }}
          />
          {/* Pulsing ring 2 */}
          <div
            className="absolute rounded-full border border-violet-500/20"
            style={{
              inset: -40,
              animation: "ping 2.5s cubic-bezier(0,0,0.2,1) infinite",
              animationDelay: "0.8s",
            }}
          />
        </div>

        {/* Floating info cards */}
        <div
          className="absolute flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0d0d1e]/90 px-4 py-3 backdrop-blur-xl shadow-xl"
          style={{
            top: "2%",
            right: "-12%",
            animation: "float 4s ease-in-out infinite",
          }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 border border-violet-500/20">
            <Cpu className="h-4 w-4 text-violet-400" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-white/80">AI Generation</p>
            <p className="text-[10px] text-white/35">React + Tailwind</p>
          </div>
        </div>

        <div
          className="absolute flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0d0d1e]/90 px-4 py-3 backdrop-blur-xl shadow-xl"
          style={{
            bottom: "8%",
            left: "-10%",
            animation: "float 5s ease-in-out infinite",
            animationDelay: "1.2s",
          }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/20">
            <Eye className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-white/80">Live Preview</p>
            <p className="text-[10px] text-white/35">Instant render</p>
          </div>
        </div>

        <div
          className="absolute flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0d0d1e]/90 px-3.5 py-2.5 backdrop-blur-xl shadow-xl"
          style={{
            top: "42%",
            right: "-18%",
            animation: "float 3.5s ease-in-out infinite",
            animationDelay: "0.5s",
          }}
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <p className="text-[11px] font-semibold text-white/75 font-mono">App ready · 14s</p>
        </div>

        <div
          className="absolute rounded-xl border border-white/[0.08] bg-[#0d0d1e]/90 px-3.5 py-2.5 backdrop-blur-xl shadow-xl"
          style={{
            bottom: "20%",
            right: "-8%",
            animation: "float 4.5s ease-in-out infinite",
            animationDelay: "2s",
          }}
        >
          <p className="text-[10px] font-mono text-white/30 mb-0.5">packages resolved</p>
          <div className="flex gap-1">
            {["react", "recharts", "dnd-kit"].map((pkg) => (
              <span key={pkg} className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-mono text-violet-300 border border-violet-500/20">
                {pkg}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { isSignedIn, has } = useAuth();
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [prompt, setPrompt] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (isFocused || prompt) return;
    const t = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(t);
  }, [isFocused, prompt]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [prompt]);

  const handleSubmit = useCallback(() => {
    if (!prompt.trim() || !isSignedIn) return;
    router.push(`/workspace?prompt=${encodeURIComponent(prompt.trim())}`);
  }, [prompt, isSignedIn, router]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSuggestion = (s: string) => {
    setPrompt(s);
    textareaRef.current?.focus();
  };

  return (
    <main className="min-h-screen bg-[#050509] selection:bg-violet-500/30 overflow-x-hidden">

      {/* ══════════════════════════════════════════════════════
          HERO — 2-column premium layout
      ══════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-0">

        {/* PixelBlast animation — hero background only, z-0 */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <PixelBlast
            variant="square"
            pixelSize={4}
            color="#B497CF"
            patternScale={2}
            patternDensity={1}
            pixelSizeJitter={0}
            enableRipples
            rippleSpeed={0.4}
            rippleThickness={0.12}
            rippleIntensityScale={1.5}
            liquid={false}
            liquidStrength={0.12}
            liquidRadius={1.2}
            liquidWobbleSpeed={5}
            speed={0.5}
            edgeFade={0.25}
            transparent
          />
        </div>

        {/* Subtle dark overlay to keep text readable over the animation */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: "rgba(5,5,9,0.55)" }}
        />

        {/* Background mesh — z-[2] so it layers above the overlay */}
        <div className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 15% 55%, rgba(109,40,217,0.1) 0%, transparent 60%)," +
              "radial-gradient(ellipse 55% 45% at 85% 30%, rgba(6,182,212,0.06) 0%, transparent 55%)," +
              "radial-gradient(ellipse 40% 40% at 55% 85%, rgba(217,70,239,0.04) 0%, transparent 55%)",
          }}
        />
        {/* Fine dot grid */}
        <div
          className="pointer-events-none absolute inset-0 z-[2] opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        {/* Bottom fade */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-[#050509] to-transparent z-[3]" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 py-24 lg:grid-cols-2 lg:gap-16 lg:py-32 xl:px-10" style={{ zIndex: 10 }}>

          {/* ─── LEFT: Content ─────────────────────────────────────── */}
          <div className="flex flex-col items-start">


            {/* Headline — 3 lines for strong visual rhythm */}
            <h1
              className="font-heading font-extrabold leading-[1.04] tracking-[-0.035em]"
              style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.25rem)" }}
            >
              <span className="block text-white/90">Build any app.</span>
              <span className="block text-white/90">In seconds.</span>
              <span className="block mt-1 bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-400 bg-clip-text text-transparent">
                No code needed.
              </span>
            </h1>

            {/* Sub-copy */}
            <p className="mt-6 max-w-[460px] text-[15.5px] leading-[1.8] text-white [text-shadow:0_0_10px_rgba(0,0,0,1)]">
              Describe what you want to build. zKill&apos;s AI writes the React code,
              resolves every dependency, and gives you a live preview — all inside your browser.
            </p>

            {/* Trust strip */}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {["Free to start", "Live preview", "Export-ready code", "No setup"].map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[12px] text-white/80 shadow-[0_0_20px_rgba(0,0,0,0.8)] backdrop-blur-sm"
                >
                  <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                  {t}
                </span>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="mt-9 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {isSignedIn ? (
                <Button
                  onClick={() => router.push("/workspace")}
                  className="group h-11 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-7 text-[14px] font-bold text-white shadow-xl shadow-violet-500/30 transition-all duration-200 hover:shadow-violet-500/50 hover:scale-[1.02] active:scale-95"
                >
                  <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
                  Open Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <SignInButton mode="modal">
                  <Button className="group h-11 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-7 text-[14px] font-bold text-white shadow-xl shadow-violet-500/30 transition-all duration-200 hover:shadow-violet-500/50 hover:scale-[1.02] active:scale-95">
                    <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
                    Start for free
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </SignInButton>
              )}
              <a
                href="#how-it-works"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.025] px-6 text-[14px] font-medium text-white/40 backdrop-blur-sm transition-all duration-200 hover:border-violet-500/25 hover:bg-violet-500/5 hover:text-white/65"
              >
                <Play className="h-3.5 w-3.5" />
                Watch demo
              </a>
            </div>

            {/* ── AI Command Console ──────────────────────────────── */}
            <div className="mt-10 w-full max-w-[520px]">
              {/* Console chrome bar */}
              <div className="flex items-center justify-between rounded-t-2xl border border-b-0 border-white/[0.08] bg-[#0d0d1c] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                  </div>
                  <span className="ml-2 text-[10px] font-mono text-white/18 tracking-wider">zKill://ai-studio</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-mono text-emerald-400/50">AI ready</span>
                </div>
              </div>

              {/* Console input body */}
              <div
                className={cn(
                  "rounded-b-2xl border transition-all duration-300",
                  isFocused
                    ? "border-violet-500/40 shadow-[0_0_0_1px_rgba(124,58,237,0.15),0_8px_40px_rgba(124,58,237,0.12)] bg-[#0b0b1e]"
                    : "border-white/[0.08] bg-[#09091a]/95 hover:border-white/[0.12] shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                )}
              >
                <div className="flex items-start gap-3 px-4 pt-4 pb-2">
                  <span className="mt-[3px] shrink-0 select-none font-mono text-[14px] text-violet-500/60">›_</span>
                  <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={PLACEHOLDERS[placeholderIndex]}
                    rows={1}
                    className="flex-1 resize-none bg-transparent text-[13.5px] leading-relaxed text-white/85 placeholder:text-white/15 focus:outline-none font-mono"
                    style={{ minHeight: 28, maxHeight: 160 }}
                  />
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.05] px-4 py-2.5 mt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTIONS.slice(0, 3).map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSuggestion(s)}
                        className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10px] font-mono text-white/28 transition-all duration-200 hover:border-violet-500/30 hover:bg-violet-500/8 hover:text-violet-300"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {isSignedIn ? (
                    <Button
                      onClick={handleSubmit}
                      disabled={!prompt.trim()}
                      className={cn(
                        "h-8 shrink-0 rounded-xl px-5 text-[12px] font-bold transition-all duration-200",
                        prompt.trim()
                          ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.03] active:scale-95"
                          : "bg-white/5 text-white/20 cursor-not-allowed"
                      )}
                    >
                      Generate
                      <Zap className="h-3 w-3" />
                    </Button>
                  ) : (
                    <SignInButton mode="modal">
                      <Button className="h-8 shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-[12px] font-bold text-white shadow-md shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.03] active:scale-95 transition-all">
                        Generate
                        <Zap className="h-3 w-3" />
                      </Button>
                    </SignInButton>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ─── RIGHT: Animated AI Visual ─────────────────────────── */}
          <AIVisual />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          BROWSER MOCKUP
      ══════════════════════════════════════════════════════ */}
      <section className="relative px-4 pb-32">
        <div className="pointer-events-none absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />
        <div className="mx-auto max-w-5xl">
          <div className="pointer-events-none absolute -bottom-4 inset-x-1/4 h-8 rounded-full bg-violet-500/15 blur-2xl" />
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a18] shadow-2xl shadow-black/70 ring-1 ring-white/[0.04]">
            <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#0d0d1d] px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/50" />
                <div className="h-3 w-3 rounded-full bg-amber-500/50" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/50" />
              </div>
              <div className="mx-auto flex h-6 w-72 items-center justify-center gap-2 rounded-lg bg-white/[0.04] px-3">
                <Globe className="h-2.5 w-2.5 text-white/20" />
                <span className="text-[11px] text-white/20 font-mono">zKill.app/workspace</span>
              </div>
            </div>
            <div className="flex h-[400px]">
              <div className="flex w-72 shrink-0 flex-col border-r border-white/[0.06] bg-[#09091a]">
                <div className="flex items-center gap-2 border-b border-white/[0.05] px-4 py-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-purple-700">
                    <Sparkles className="h-2.5 w-2.5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-white/70 font-heading">Kanban Board</span>
                  <span className="ml-auto rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400 font-medium">Live</span>
                </div>
                <div className="flex-1 space-y-3 px-3 py-4 overflow-hidden">
                  <div className="flex justify-end">
                    <div className="max-w-[195px] rounded-2xl rounded-br-sm bg-violet-500/12 border border-violet-500/20 px-3 py-2.5">
                      <p className="text-[12px] leading-relaxed text-white/75">Build a kanban board with 3 columns and drag-and-drop</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700">
                      <Sparkles className="h-2.5 w-2.5 text-white" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.06] px-3 py-2.5">
                      <p className="text-[12px] leading-relaxed text-white/55">
                        I&apos;ll build a Kanban board with Todo, In Progress, and Done columns using{" "}
                        <code className="text-violet-400 bg-violet-500/10 px-1 rounded text-[11px]">@dnd-kit</code>{" "}
                        for smooth drag-and-drop…
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700">
                      <Sparkles className="h-2.5 w-2.5 text-white" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.06] px-3 py-2.5">
                      {[0, 0.2, 0.4].map((d) => (
                        <span key={d} className="h-1.5 w-1.5 rounded-full bg-violet-400/60 animate-bounce" style={{ animationDelay: `${d}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="border-t border-white/[0.05] px-3 py-3">
                  <div className="flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
                    <span className="flex-1 text-[12px] text-white/20">Refine your app…</span>
                    <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-violet-500/20">
                      <ArrowRight className="h-2.5 w-2.5 text-violet-400" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-0 border-b border-white/[0.06] px-3">
                  <button className="relative px-4 py-2.5 text-xs font-medium text-white/80">
                    Preview
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500" />
                  </button>
                  <button className="px-4 py-2.5 text-xs text-white/25">Code</button>
                  <div className="ml-auto flex items-center gap-2 pr-2">
                    <div className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-cyan-500/10 border border-white/[0.06] px-2.5 py-1">
                      <Bot className="h-3 w-3 text-violet-400" />
                      <span className="text-[11px] text-violet-300 font-medium">Enhance</span>
                      <span className="rounded bg-violet-500/25 px-1 text-[9px] font-bold text-violet-300">PRO</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 gap-3 overflow-hidden bg-[#0f0f20] p-5">
                  {["To Do", "In Progress", "Done"].map((col, ci) => (
                    <div key={col} className="flex w-1/3 flex-col gap-2">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-white/30">{col}</span>
                        <span className="rounded-full bg-white/[0.05] border border-white/[0.05] px-2 py-0.5 text-[10px] text-white/22">{[3, 2, 1][ci]}</span>
                      </div>
                      {Array.from({ length: [3, 2, 1][ci] }).map((_, i) => (
                        <div key={i} className="rounded-xl border border-white/[0.07] bg-[#15152a] p-3">
                          <div className="mb-2 h-2 rounded-full bg-white/10" style={{ width: `${55 + i * 15}%` }} />
                          <div className="h-1.5 w-3/4 rounded-full bg-white/[0.06]" />
                          <div className="mt-2 flex items-center gap-1">
                            <div className={cn("h-1.5 w-1.5 rounded-full", ci === 0 ? "bg-amber-400/60" : ci === 1 ? "bg-violet-400/60" : "bg-emerald-400/60")} />
                            <div className="h-1 w-8 rounded-full bg-white/[0.06]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          STATS
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 pb-28">
        <div className="mx-auto max-w-3xl">
          <div className="grid grid-cols-3 gap-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0d0d1a] to-[#0a0a15]">
            {STATS.map((s, i) => (
              <div key={s.label} className={cn("px-8 py-10 text-center", i < STATS.length - 1 && "border-r border-white/[0.07]")}>
                <p className="font-heading text-[2.4rem] font-extrabold tracking-tight leading-none">
                  <GradientTitle>{s.value}</GradientTitle>
                </p>
                <p className="mt-2.5 text-sm text-white/30 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 pb-32" id="features">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <SectionLabel>Capabilities</SectionLabel>
          <SectionHeading white="Everything you need" gradient="to ship faster." />
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-white/32">
            zKill is an end-to-end AI development environment. From prompt to deployable code — nothing else needed.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.04] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="group relative bg-[#050509] p-7 transition-all duration-300 hover:bg-[#0d0d1a] overflow-hidden cursor-default">
              <div className={cn(
                "pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100",
                color === "violet" ? "bg-violet-500/15" : "bg-cyan-500/15"
              )} />
              <div className={cn(
                "mb-5 flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300",
                color === "violet"
                  ? "border-violet-500/20 bg-violet-500/8 group-hover:border-violet-500/40 group-hover:bg-violet-500/15"
                  : "border-cyan-500/20 bg-cyan-500/8 group-hover:border-cyan-500/40 group-hover:bg-cyan-500/15"
              )}>
                <Icon className={cn(
                  "h-[18px] w-[18px] transition-colors duration-300",
                  color === "violet" ? "text-violet-400/70 group-hover:text-violet-300" : "text-cyan-400/70 group-hover:text-cyan-300"
                )} />
              </div>
              <p className="mb-2 text-sm font-bold text-white/85 font-heading leading-snug">{label}</p>
              <p className="text-[13.5px] leading-relaxed text-white/32">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════ */}
      <section className="relative px-4 pb-32 overflow-hidden" id="how-it-works">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/[0.025] to-transparent" />
        <div className="mx-auto mb-16 max-w-3xl text-center relative z-10">
          <SectionLabel>Workflow</SectionLabel>
          <SectionHeading white="From idea to app" gradient="in four steps." />
        </div>
        <div className="mx-auto max-w-2xl relative z-10">
          <div className="absolute left-[31px] top-5 bottom-12 w-px bg-gradient-to-b from-violet-500/30 via-violet-500/15 to-transparent" />
          {STEPS.map((step, i) => (
            <div key={step.number} className={cn("flex gap-7", i < STEPS.length - 1 && "mb-12")}>
              <div className="relative flex h-16 w-16 shrink-0 flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-purple-600/5">
                  <step.icon className="h-5 w-5 text-violet-400" />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#050509] border border-white/[0.08] text-[10px] font-bold font-mono text-white/30">
                  {step.number}
                </span>
              </div>
              <div className="pt-3.5">
                <p className="mb-1.5 font-heading text-[15px] font-bold text-white/88">{step.label}</p>
                <p className="text-[13.5px] leading-relaxed text-white/32">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 pb-32 overflow-hidden">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <SectionLabel>Loved by Builders</SectionLabel>
          <SectionHeading white="Developers ship faster" gradient="with zKill." />
        </div>
        <div className="relative">
          <div className="pointer-events-none absolute left-0 inset-y-0 w-32 z-10 bg-gradient-to-r from-[#050509] to-transparent" />
          <div className="pointer-events-none absolute right-0 inset-y-0 w-32 z-10 bg-gradient-to-l from-[#050509] to-transparent" />
          <div className="flex animate-marquee gap-5" style={{ width: "max-content" }}>
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div key={i} className="w-80 shrink-0 rounded-2xl border border-white/[0.07] bg-[#0d0d1a] p-6">
                <div className="mb-4 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mb-5 text-[13.5px] leading-relaxed text-white/55">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-xs font-bold text-white">
                    {t.author[0]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white/75">{t.author}</p>
                    <p className="text-[11px] text-white/30">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          PRICING
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 pb-32" id="pricing">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <SectionLabel>Pricing</SectionLabel>
          <SectionHeading white="Start free," gradient="scale when you're ready." />
          <p className="mx-auto mt-5 max-w-sm text-sm text-white/32">
            No credit card required. Cancel or change plans anytime.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const planOrder: Record<string, number> = { free: 0, starter: 1, pro: 2 };
            const activePlanKey = isSignedIn
              ? has?.({ plan: "pro" }) ? "pro" : has?.({ plan: "starter" }) ? "starter" : "free"
              : null;
            const isActive = isSignedIn && activePlanKey === plan.key;
            const isDowngrade = isSignedIn && activePlanKey !== null && !isActive && planOrder[plan.key] < planOrder[activePlanKey];
            return (
              <div
                key={plan.key}
                className={cn(
                  "relative flex flex-col rounded-2xl p-7 transition-all duration-300",
                  plan.featured
                    ? "border border-violet-500/30 bg-gradient-to-b from-violet-500/[0.08] to-violet-500/[0.02] shadow-[0_0_50px_rgba(124,58,237,0.1)]"
                    : "border border-white/[0.07] bg-[#0d0d1a] hover:border-white/[0.12]"
                )}
              >
                {plan.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-1 text-[11px] font-bold text-white shadow-lg shadow-violet-500/25">Most Popular</span>
                  </div>
                )}
                <div className="mb-1 flex items-center gap-2">
                  <p className="font-heading text-sm font-bold text-white/90">{plan.label}</p>
                  {isActive && (
                    <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-300">Active</span>
                  )}
                </div>
                <p className="mb-7 text-xs leading-relaxed text-white/32">{plan.description}</p>
                <div className="mb-0.5 flex items-baseline gap-1">
                  <span className="font-heading text-4xl font-extrabold">
                    {plan.price === 0 ? <WhiteTitle>$0</WhiteTitle> : <VioletTitle>${plan.price}</VioletTitle>}
                  </span>
                  {plan.price > 0 && <span className="text-sm text-white/25">/mo</span>}
                </div>
                <p className="mb-7 text-xs text-white/20">{plan.price === 0 ? "Always free" : "Billed monthly"}</p>
                <div className="mb-8 space-y-3 border-t border-white/[0.06] pt-7">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                        plan.featured ? "bg-violet-500/20 border border-violet-500/25" : "bg-white/[0.07] border border-white/[0.08]"
                      )}>
                        <Check className={cn("h-2.5 w-2.5", plan.featured ? "text-violet-300" : "text-white/40")} />
                      </div>
                      <span className="text-xs text-white/48">{f}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto">
                  {isActive ? (
                    <Button disabled className="w-full rounded-xl text-sm font-semibold opacity-40 cursor-not-allowed border border-white/10 bg-transparent text-white/50" variant="ghost">✓ Current plan</Button>
                  ) : plan.price === 0 ? (
                    isSignedIn ? (
                      <Button disabled className="w-full rounded-xl text-sm font-semibold opacity-40 cursor-not-allowed border border-white/10 bg-transparent text-white/50" variant="ghost">Default plan</Button>
                    ) : (
                      <SignInButton mode="modal">
                        <Button className="w-full rounded-xl text-sm font-semibold border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80 hover:border-white/20" variant="ghost">
                          Get started free <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </SignInButton>
                    )
                  ) : isSignedIn ? (
                    <CheckoutButton
                      planId={plan.planId}
                      planPeriod="month"
                      checkoutProps={{ appearance: { elements: { drawerRoot: { zIndex: 2000 } } } }}
                    >
                      <Button
                        className={cn(
                          "w-full rounded-xl text-sm font-semibold transition-all duration-200",
                          plan.featured
                            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-95"
                            : "border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80"
                        )}
                        variant="ghost"
                      >
                        {isDowngrade ? "Downgrade" : "Get started"} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </CheckoutButton>
                  ) : (
                    <SignInButton mode="modal">
                      <Button
                        className={cn(
                          "w-full rounded-xl text-sm font-semibold transition-all duration-200",
                          plan.featured
                            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-95"
                            : "border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80"
                        )}
                        variant="ghost"
                      >
                        Get started <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </SignInButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════════════════ */}
      <section className="px-4 pb-32" id="faq">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <SectionLabel>FAQ</SectionLabel>
          <SectionHeading white="Questions we" gradient="hear a lot." />
        </div>
        <div className="mx-auto max-w-2xl space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className={cn(
                "rounded-2xl border transition-all duration-300",
                openFaq === i ? "border-violet-500/25 bg-violet-500/[0.04]" : "border-white/[0.06] bg-[#0d0d1a] hover:border-white/[0.10]"
              )}
            >
              <button
                className="flex w-full items-center justify-between px-6 py-5 text-left"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span className="text-sm font-semibold text-white/78 pr-4">{faq.q}</span>
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-white/28 transition-transform duration-300", openFaq === i && "rotate-180 text-violet-400")} />
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5 animate-slide-up">
                  <p className="text-[13.5px] leading-relaxed text-white/38">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════════════════ */}
      <section className="relative mx-4 mb-32 max-w-5xl overflow-hidden rounded-3xl border border-violet-500/18 px-10 py-28 text-center xl:mx-auto">
        <div className="pointer-events-none absolute inset-0 aurora-animate opacity-50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050509]/20 via-transparent to-[#050509]/70" />
        <div className="pointer-events-none absolute -left-20 top-1/2 -translate-y-1/2 h-72 w-72 rounded-full bg-violet-600/12 blur-3xl animate-glow-pulse" />
        <div className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 h-72 w-72 rounded-full bg-cyan-600/8 blur-3xl animate-glow-pulse" style={{ animationDelay: "1.5s" }} />
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-2">
            <Zap className="h-3.5 w-3.5 text-violet-400" />
            <span className="text-xs font-semibold text-violet-300 uppercase tracking-wider">Start building for free</span>
          </div>
          <h2 className="mx-auto max-w-2xl font-heading font-extrabold leading-[1.04] tracking-tight"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
            <WhiteTitle>Your next app is</WhiteTitle>
            <br />
            <GradientTitle>one prompt away.</GradientTitle>
          </h2>
          <p className="mx-auto mb-10 mt-6 max-w-md text-[15px] leading-relaxed text-white/35">
            Join thousands of developers who ship ideas faster with zKill. 10 free builds on sign up — no credit card needed.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <SignInButton mode="modal">
              <Button
                size="lg"
                className="group h-12 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-9 text-[15px] font-bold text-white shadow-xl shadow-violet-500/25 transition-all duration-200 hover:shadow-violet-500/45 hover:scale-[1.02] active:scale-95"
              >
                <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
                Start building free
              </Button>
            </SignInButton>
            <a
              href="#features"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-8 text-[15px] font-semibold text-white/45 transition-all duration-200 hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white/75"
            >
              Explore features
              <ChevronDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════ */}
      <footer className="border-t border-white/[0.05] py-12 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-heading text-[15px] font-bold">
                <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">zKill</span>
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-white/25">
              <a href="#features" className="transition-colors hover:text-white/55">Features</a>
              <a href="#pricing" className="transition-colors hover:text-white/55">Pricing</a>
              <a href="#faq" className="transition-colors hover:text-white/55">FAQ</a>
            </div>
            <p className="text-xs text-white/18">© 2026 zKill · Built by Zeesu Royalist</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
