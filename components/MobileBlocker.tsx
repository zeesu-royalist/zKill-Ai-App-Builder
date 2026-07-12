"use client";

import { Monitor, Sparkles } from "lucide-react";

export function MobileBlocker() {
  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center bg-[#06060f] px-6 text-center overflow-hidden">
      {/* Aurora background */}
      <div className="pointer-events-none absolute inset-0 aurora-bg" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-violet-600/6 blur-[100px]" />

      {/* Card */}
      <div className="relative z-10 glass rounded-3xl px-10 py-14 max-w-sm border border-violet-500/15">
        {/* Icon */}
        <div className="relative mx-auto mb-8 flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-700/10 blur-xl" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/15 to-purple-700/10 shadow-2xl shadow-violet-500/10">
            <Monitor className="h-10 w-10 text-violet-400" />
          </div>
        </div>

        {/* Logo */}
        <div className="mb-1 flex items-center justify-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-purple-700">
            <Sparkles className="h-2.5 w-2.5 text-white" />
          </div>
          <span className="font-heading text-sm font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
            zKill
          </span>
        </div>

        <h1 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-white/90">
          Desktop Required
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-white/40">
          The zKill workspace is built for larger screens. Open this page on a desktop or laptop for the full experience.
        </p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-violet-500/30" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/15">
            Switch to desktop
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-violet-500/30" />
        </div>
      </div>
    </div>
  );
}
