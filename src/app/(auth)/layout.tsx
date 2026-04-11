import { Activity } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-card border-r border-border relative overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(oklch(0.72 0.19 163 / 50%) 1px, transparent 1px),
              linear-gradient(90deg, oklch(0.72 0.19 163 / 50%) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-semibold tracking-tight">Robinhood</span>
        </div>

        {/* Tagline */}
        <div className="relative z-10 space-y-4">
          <h1 className="text-4xl font-bold tracking-tight leading-tight">
            Trade smarter.<br />
            <span className="text-primary">Journal everything.</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
            Track your trades, analyze performance, and build discipline with a professional-grade trading journal.
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-8 relative z-10">
          <div>
            <p className="text-2xl font-bold font-mono text-primary">30+</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Analytics</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-primary">5</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Broker Imports</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-primary">100%</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Open Source</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
