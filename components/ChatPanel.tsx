"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useUser } from "@clerk/nextjs";
import {
  ArrowUp,
  Paperclip,
  Loader2,
  X,
  Sparkles,
  Wand2,
  Square,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { PricingModal } from "@/components/PricingModal";
import type { Message, StatusStep } from "@/types/workspace";
import { createClient } from "@supabase/supabase-js";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface ChatPanelProps {
  messages: Message[];
  isGenerating: boolean;
  isImproving: boolean;
  statusLog: StatusStep[];
  credits: number;
  initialPrompt: string | null;
  onGenerate: (prompt: string, imageUrl?: string) => Promise<void>;
  onStop: () => void;
  userId: string;
  workspaceId: string | null;
  appTitle: string | null;
}

export function ChatPanel({
  messages,
  isGenerating,
  isImproving,
  statusLog,
  credits,
  initialPrompt,
  onGenerate,
  onStop,
  userId,
  workspaceId,
  appTitle,
}: ChatPanelProps) {
  const { user } = useUser();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [input, setInput] = useState("");
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const hasAutoSubmittedRef = useRef(false);
  const noCredits = credits <= 0;

  const lastMsg = messages[messages.length - 1];
  const isStreamingAssistant = isImproving && lastMsg?.role === "assistant";

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

  // Auto-scroll on new messages or streaming updates
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isGenerating, isImproving]);

  useEffect(() => {
    if (!initialPrompt || hasAutoSubmittedRef.current || messages.length > 0)
      return;
    hasAutoSubmittedRef.current = true;
    onGenerate(initialPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating || isImproving || noCredits) return;
    setInput("");
    setPendingImageUrl(null);
    await onGenerate(trimmed, pendingImageUrl ?? undefined);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setIsUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${userId}/${workspaceId ?? "new"}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("workspace-images")
        .upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage
        .from("workspace-images")
        .getPublicUrl(path);
      setPendingImageUrl(data.publicUrl);
    } catch {
      // silent
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const canSubmit =
    input.trim().length > 0 && !isGenerating && !isImproving && !noCredits;

  return (
    <div className="flex w-[320px] shrink-0 flex-col bg-[#09091a] border-r border-white/[0.06]">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 shadow-md shadow-violet-500/20">
            <Sparkles className="h-3 w-3 text-white" />
          </div>
          <span className="truncate text-sm font-bold text-white/80 font-heading">
            {appTitle ?? "zKill AI"}
          </span>
        </div>

        <PricingModal reason={noCredits ? "credits" : "upgrade"}>
          <span
            className={cn(
              "cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all duration-200",
              noCredits
                ? "bg-red-500/15 text-red-400/80 hover:bg-red-500/25 border border-red-500/20"
                : "bg-violet-500/10 text-violet-300 hover:bg-violet-500/20 border border-violet-500/20"
            )}
          >
            {noCredits ? (
              "Upgrade"
            ) : (
              <span className="flex items-center gap-1">
                <Zap className="h-2.5 w-2.5 fill-violet-400" />
                {credits} {credits !== 1 ? "credits" : "credit"}
              </span>
            )}
          </span>
        </PricingModal>
      </div>

      {/* ── Messages ───────────────────────────────────────────────────── */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-3 py-4 scrollbar-hide"
      >
        {messages.length === 0 && !isGenerating && (
          <div className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-purple-700/15 border border-violet-500/20">
              <Sparkles className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white/50 font-heading">Ready to build</p>
              <p className="mt-1 text-xs text-white/20">
                Describe what you want to create…
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map((msg, i) => {
            const isLast = i === messages.length - 1;
            const isLiveStream = isLast && isStreamingAssistant;

            return (
              <div key={i}>
                {msg.role === "user" ? (
                  /* ── User bubble ── */
                  <div className="flex items-start justify-end gap-2">
                    <div className="max-w-[85%] space-y-1.5">
                      {msg.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={msg.imageUrl}
                          alt="uploaded"
                          className="max-h-40 w-full rounded-xl object-cover border border-white/[0.06]"
                        />
                      )}
                      <div className="rounded-2xl rounded-br-sm bg-violet-500/12 border border-violet-500/20 px-3.5 py-2.5">
                        <p className="text-[13px] leading-relaxed text-white/80 wrap-break-word">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                    {user?.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.imageUrl}
                        alt={user.fullName ?? "You"}
                        className="mt-0.5 h-6 w-6 shrink-0 rounded-full ring-1 ring-white/10"
                      />
                    ) : (
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 border border-violet-500/20 text-[10px] font-bold text-violet-300">
                        {user?.firstName?.[0] ?? "U"}
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── AI bubble ── */
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 shadow-md shadow-violet-500/20">
                      <Sparkles className="h-2.5 w-2.5 text-white" />
                    </div>
                    <div className="min-w-0 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.06] px-3.5 py-2.5">
                      {isLiveStream && !msg.content ? (
                        /* Thinking indicator */
                        <div className="flex items-center gap-2">
                          <Wand2 className="h-3 w-3 shrink-0 text-violet-400/60 animate-pulse" />
                          <span className="text-[12px] text-white/30 animate-pulse">
                            Agent is thinking…
                          </span>
                        </div>
                      ) : isLiveStream && msg.content ? (
                        /* Streaming thinking text */
                        <div>
                          <div className="mb-1.5 flex items-center gap-1.5">
                            <Wand2 className="h-3 w-3 shrink-0 text-violet-400/60" />
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-400/50">
                              Reasoning
                            </span>
                          </div>
                          <p className="text-[12px] leading-relaxed text-white/35 wrap-break-word">
                            {msg.content}
                            <span className="ml-0.5 inline-block h-3 w-0.5 animate-[blink_1s_ease-in-out_infinite] bg-violet-400/60 align-middle" />
                          </p>
                        </div>
                      ) : (
                        /* Completed message */
                        <div className="prose prose-sm prose-invert max-w-none wrap-break-word text-[13px] leading-relaxed text-white/65 [&_code]:rounded-md [&_code]:bg-violet-500/10 [&_code]:border [&_code]:border-violet-500/20 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-violet-300 [&_code]:text-xs [&_code]:break-all [&_code]:font-mono [&_li]:my-0.5 [&_p]:my-1 [&_pre]:overflow-x-auto! [&_pre]:whitespace-pre-wrap! [&_ul]:my-1">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Live status steps */}
          {isGenerating && (
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 shadow-md shadow-violet-500/20">
                <Sparkles className="h-2.5 w-2.5 text-white" />
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.06] px-3.5 py-3">
                <div className="space-y-2">
                  {statusLog.map((step, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <div className="flex h-4 w-4 shrink-0 items-center justify-center">
                        {step.status === "running" ? (
                          <Loader2 className="h-3 w-3 animate-spin text-violet-400" />
                        ) : (
                          <div className="flex h-3 w-3 items-center justify-center rounded-full bg-violet-500/20">
                            <svg className="h-2 w-2 text-violet-400" viewBox="0 0 12 12" fill="none">
                              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-[12px] transition-colors duration-300 font-mono",
                          step.status === "running" ? "text-white/70" : "text-white/20"
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── No-credits banner ──────────────────────────────────────────── */}
      {noCredits && (
        <div className="mx-3 mb-2 rounded-xl border border-red-500/20 bg-gradient-to-b from-red-950/50 to-red-900/20 px-4 py-3">
          <p className="mb-2 text-[12px] font-semibold text-red-400/80">
            You&apos;ve used all your credits
          </p>
          <PricingModal reason="credits">
            <span className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-3 text-xs font-bold text-white transition-all hover:shadow-lg hover:shadow-violet-500/20 active:scale-95">
              <Sparkles className="h-3 w-3" />
              Upgrade plan
            </span>
          </PricingModal>
        </div>
      )}

      {/* ── Input ──────────────────────────────────────────────────────── */}
      <div className="border-t border-white/[0.06] p-3">
        {pendingImageUrl && (
          <div className="relative mb-2 w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pendingImageUrl}
              alt="pending upload"
              className="h-16 w-16 rounded-xl object-cover border border-white/[0.08]"
            />
            <button
              onClick={() => setPendingImageUrl(null)}
              className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#09091a] border border-white/[0.12] text-white/50 hover:text-white transition-colors"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        )}

        <div
          className={cn(
            "rounded-xl border transition-all duration-200",
            isGenerating || isImproving
              ? "border-white/[0.04] bg-white/[0.02]"
              : noCredits
                ? "border-white/[0.04] bg-white/[0.02] opacity-60"
                : "border-white/[0.07] bg-white/[0.03] hover:border-violet-500/25 focus-within:border-violet-500/35 focus-within:bg-violet-500/[0.03]"
          )}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating || isImproving || noCredits}
            placeholder={
              noCredits
                ? "Upgrade to keep building…"
                : isImproving
                  ? "Agent is working…"
                  : isGenerating
                    ? "Generating your app…"
                    : "Ask AI to modify your app…"
            }
            rows={1}
            className="w-full resize-none bg-transparent px-3.5 pb-2 pt-3 text-[13px] text-white/80 placeholder:text-white/20 focus:outline-none font-sans"
            style={{ maxHeight: 160 }}
          />

          <div className="flex items-center justify-between px-2 pb-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileRef.current?.click()}
              disabled={isGenerating || isImproving || isUploading || noCredits}
              className="h-7 w-7 rounded-lg text-white/20 hover:bg-white/5 hover:text-white/50 disabled:opacity-30 transition-colors"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Paperclip className="h-3.5 w-3.5" />
              )}
            </Button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {isGenerating || isImproving ? (
              <Button
                size="icon"
                onClick={onStop}
                className="h-7 w-7 rounded-lg bg-white/8 text-white/50 hover:bg-white/15 hover:text-white active:scale-95 transition-all"
              >
                <Square className="h-3 w-3 fill-current" />
              </Button>
            ) : (
              <Button
                size="icon"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={cn(
                  "h-7 w-7 rounded-lg transition-all duration-200",
                  canSubmit
                    ? "bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-md shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105 active:scale-95"
                    : "bg-white/[0.06] text-white/20"
                )}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <p className="mt-2 text-center text-[10px] text-white/15 font-mono">
          {isGenerating || isImproving
            ? "Click ■ to stop · AI is working"
            : "⏎ send · Shift+⏎ new line"}
        </p>
      </div>
    </div>
  );
}
