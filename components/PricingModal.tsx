"use client";

import { useAuth, SignInButton } from "@clerk/nextjs";
import { CheckoutButton } from "@clerk/nextjs/experimental";
import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { VioletTitle, WhiteTitle } from "./reusables";
import { PRICING_PLANS } from "@/lib/constants";

interface PricingModalProps {
  children: React.ReactNode;
  reason?: "credits" | "upgrade";
}

export function PricingModal({
  children,
  reason = "upgrade",
}: PricingModalProps) {
  const { isSignedIn, has } = useAuth();

  const title =
    reason === "credits" ? "You're out of credits" : "Choose your plan";
  const description =
    reason === "credits"
      ? "You've used all your credits. Upgrade to keep building without limits."
      : "Pick a plan that matches how fast you build.";

  const planOrder: Record<string, number> = { free: 0, starter: 1, pro: 2 };

  const activePlanKey = isSignedIn
    ? has?.({ plan: "pro" })
      ? "pro"
      : has?.({ plan: "starter" })
        ? "starter"
        : "free"
    : null;

  return (
    <Dialog>
      <DialogTrigger className="cursor-pointer">{children}</DialogTrigger>
      <DialogContent className="border-violet-500/15 bg-[#0a0a18] p-0 text-white sm:max-w-5xl max-h-[90dvh] overflow-y-auto shadow-2xl shadow-violet-500/10">
        {/* Glow top */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent rounded-t-xl" />

        <DialogHeader className="px-7 pt-8 pb-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 shadow-lg shadow-violet-500/25">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-heading text-sm font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              zKill
            </span>
          </div>
          <DialogTitle className="font-heading text-2xl font-extrabold tracking-tight">
            <VioletTitle>{title}</VioletTitle>
          </DialogTitle>
          <DialogDescription className="text-sm text-white/35 mt-1">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 px-7 pb-8 sm:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const isActive = isSignedIn && activePlanKey === plan.key;
            const isDowngrade =
              isSignedIn &&
              activePlanKey !== null &&
              !isActive &&
              planOrder[plan.key] < planOrder[activePlanKey];

            return (
              <div
                key={plan.key}
                className={cn(
                  "relative flex flex-col rounded-2xl border p-6 transition-all duration-300",
                  plan.featured
                    ? "border-violet-500/35 bg-gradient-to-b from-violet-500/[0.09] to-violet-500/[0.02] shadow-[0_0_30px_rgba(124,58,237,0.1)]"
                    : "border-white/[0.07] bg-[#06060f] hover:border-white/[0.12]"
                )}
              >
                {plan.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-3 py-1 text-[11px] font-bold text-white shadow-lg shadow-violet-500/25">
                      Most Popular
                    </span>
                  </div>
                )}

                {/* Plan name + badge */}
                <div className="mb-1 flex items-center gap-2">
                  <p className="font-heading text-sm font-bold text-white/90">{plan.label}</p>
                  {isActive && (
                    <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                      Active
                    </span>
                  )}
                </div>

                <p className="mb-5 text-xs leading-relaxed text-white/35">{plan.description}</p>

                {/* Price */}
                <div className="mb-0.5 flex items-baseline gap-1">
                  <span className="font-heading text-3xl font-extrabold">
                    {plan.price === 0 ? (
                      <WhiteTitle>$0</WhiteTitle>
                    ) : (
                      <VioletTitle>${plan.price}</VioletTitle>
                    )}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-sm text-white/25">/mo</span>
                  )}
                </div>
                <p className="mb-6 text-xs text-white/20">
                  {plan.price === 0 ? "Always free" : "Billed monthly"}
                </p>

                {/* Features */}
                <div className="mb-7 space-y-2.5 border-t border-white/[0.06] pt-6">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                        plan.featured
                          ? "bg-violet-500/20 border border-violet-500/25"
                          : "bg-white/[0.07] border border-white/[0.08]"
                      )}>
                        <Check className={cn(
                          "h-2.5 w-2.5",
                          plan.featured ? "text-violet-300" : "text-white/40"
                        )} />
                      </div>
                      <span className="text-xs text-white/50">{f}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="mt-auto">
                  {isActive ? (
                    <Button
                      disabled
                      className="w-full rounded-xl text-sm font-semibold opacity-40 cursor-not-allowed border border-white/10 bg-transparent text-white/50"
                      variant="ghost"
                    >
                      ✓ Current plan
                    </Button>
                  ) : plan.price === 0 ? (
                    isSignedIn ? (
                      <Button
                        disabled
                        className="w-full rounded-xl text-sm font-semibold opacity-40 cursor-not-allowed border border-white/10 bg-transparent text-white/50"
                        variant="ghost"
                      >
                        Default plan
                      </Button>
                    ) : (
                      <SignInButton mode="modal">
                        <Button
                          className="w-full rounded-xl text-sm font-semibold border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80 hover:border-white/20"
                          variant="ghost"
                        >
                          Get started free
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </SignInButton>
                    )
                  ) : isSignedIn ? (
                    <CheckoutButton
                      planId={plan.planId}
                      planPeriod="month"
                      checkoutProps={{
                        appearance: {
                          elements: { drawerRoot: { zIndex: 2000 } },
                        },
                      }}
                    >
                      <Button
                        className={cn(
                          "w-full rounded-xl text-sm font-semibold transition-all duration-200",
                          plan.featured
                            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-95"
                            : "border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80 hover:border-white/20"
                        )}
                        variant="ghost"
                      >
                        {isDowngrade ? "Downgrade" : "Upgrade"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </CheckoutButton>
                  ) : (
                    <SignInButton mode="modal">
                      <Button
                        className={cn(
                          "w-full rounded-xl text-sm font-semibold transition-all duration-200",
                          plan.featured
                            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-95"
                            : "border border-white/10 bg-transparent text-white/55 hover:bg-white/5 hover:text-white/80 hover:border-white/20"
                        )}
                        variant="ghost"
                      >
                        Upgrade
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </SignInButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
