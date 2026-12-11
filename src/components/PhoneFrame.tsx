import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

export function PhoneFrame({ children, className = "" }: Props) {
  return (
    <main className="h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center sm:py-3 sm:px-3 bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-950">
      <div
        className={`relative w-full max-w-[430px] h-full sm:max-h-[820px] flex flex-col sm:rounded-[28px] bg-slate-900/85 sm:border border-white/15 shadow-2xl overflow-hidden backdrop-blur-md ${className}`}
      >
        {children}
      </div>
    </main>
  );
}
