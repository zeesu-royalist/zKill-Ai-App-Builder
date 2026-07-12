import Link from "next/link";
import { UserButton, SignInButton, Show } from "@clerk/nextjs";
import { Zap, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkUser } from "@/lib/checkUser";
import { PricingModal } from "@/components/PricingModal";

export default async function Header() {
  const user = await checkUser();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-white/[0.06] bg-[#06060f]/80 backdrop-blur-xl">
      {/* Subtle top glow line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent" />

      <nav className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 select-none group">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 shadow-lg shadow-violet-500/25 transition-all duration-300 group-hover:shadow-violet-500/40 group-hover:scale-105">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-heading text-[15px] font-bold tracking-tight">
            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              zKill
            </span>
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <Show when="signed-in">
            <Link
              href="/projects"
              className="hidden sm:block text-[13px] font-medium text-white/40 transition-all duration-200 hover:text-white/80"
            >
              Projects
            </Link>

            {user && (
              <PricingModal>
                <span className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/8 px-3 text-[11px] font-medium text-violet-300 transition-all duration-200 hover:border-violet-500/40 hover:bg-violet-500/15 hover:text-violet-200">
                  <Zap className="h-2.5 w-2.5 fill-violet-400 text-violet-400" />
                  {user.credits} credits
                </span>
              </PricingModal>
            )}

            <UserButton />
          </Show>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex text-[13px] font-medium text-white/40 hover:text-white/80 hover:bg-white/5"
              >
                Sign in
              </Button>
            </SignInButton>

            <SignInButton mode="modal">
              <Button
                size="sm"
                className="h-8 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-4 text-[13px] font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-200 hover:shadow-violet-500/35 hover:scale-[1.02] active:scale-95"
              >
                Get Started
                <ArrowRight className="h-3 w-3 opacity-80" />
              </Button>
            </SignInButton>
          </Show>
        </div>
      </nav>
    </header>
  );
}
