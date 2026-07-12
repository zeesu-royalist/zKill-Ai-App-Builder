export const VioletTitle = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span
    className={`bg-gradient-to-br from-violet-300 via-violet-400 to-purple-600 bg-clip-text text-transparent ${className}`}
  >
    {children}
  </span>
);

export const CyanTitle = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span
    className={`bg-gradient-to-br from-cyan-300 via-cyan-400 to-sky-500 bg-clip-text text-transparent ${className}`}
  >
    {children}
  </span>
);

export const GradientTitle = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span
    className={`bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent ${className}`}
  >
    {children}
  </span>
);

export const WhiteTitle = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span className={`text-white/90 ${className}`}>{children}</span>
);

export const SectionLabel = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <p className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/8 px-3 py-1 text-xs font-semibold tracking-widest text-violet-400 uppercase mb-5">
    <span className="h-1 w-1 rounded-full bg-violet-400 animate-pulse" />
    {children}
  </p>
);

export const SectionHeading = ({
  white,
  gradient,
  className = "",
}: {
  white: string;
  gradient: string;
  className?: string;
}) => (
  <h2
    className={`font-heading text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-tight ${className}`}
  >
    <WhiteTitle>{white}</WhiteTitle>
    <br />
    <GradientTitle>{gradient}</GradientTitle>
  </h2>
);

/* Kept for backward-compat with PricingModal & page.tsx */
export const GrayTitle = WhiteTitle;
export const BlueTitle = VioletTitle;
