import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "./Icon";

export function PageShell({
  title,
  subtitle,
  children,
  action,
  wide,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="mx-auto w-full px-4 pb-28 pt-5 sm:px-6 md:pb-12">
      <div className={cn("anim-page mx-auto w-full", wide ? "max-w-5xl" : "max-w-3xl")}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em] text-white">{title}</h1>
            {subtitle && <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-white/45">{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}

export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "ios-card p-4",
        onClick && "press cursor-pointer hover:bg-white/[0.06] active:bg-white/[0.08]",
        className,
      )}
    >
      {children}
    </div>
  );
}

type BtnVariant = "primary" | "tinted" | "soft" | "ghost" | "danger";

export function Btn({
  children,
  onClick,
  variant = "primary",
  size = "md",
  className,
  disabled,
  icon,
  full,
}: {
  children?: ReactNode;
  onClick?: () => void;
  variant?: BtnVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  icon?: ReactNode;
  full?: boolean;
}) {
  const variants: Record<BtnVariant, string> = {
    primary:
      "bg-[#0a84ff] text-white shadow-[0_8px_24px_-8px_rgba(10,132,255,0.9)] hover:bg-[#3d9dff] active:bg-[#0071e3]",
    tinted: "bg-[#0a84ff]/15 text-[#6fb5ff] hover:bg-[#0a84ff]/25",
    soft: "bg-white/[0.09] text-white hover:bg-white/[0.14] active:bg-white/[0.18]",
    ghost: "bg-white/[0.04] text-white/80 hover:bg-white/[0.09] hover:text-white",
    danger: "bg-[#ff453a]/15 text-[#ff7b72] hover:bg-[#ff453a]/25",
  };
  const sizes = {
    sm: "px-3.5 py-1.5 text-[13px] rounded-full",
    md: "px-4 py-2.5 text-[15px] rounded-2xl",
    lg: "px-5 py-3.5 text-[16px] rounded-[18px]",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "apple-button press inline-flex items-center justify-center gap-2 font-semibold disabled:pointer-events-none disabled:opacity-40",
        sizes[size],
        variants[variant],
        full && "w-full",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "apple-button press shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium",
        active ? "bg-white text-black" : "glass-thin text-white/70 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

/** iOS segmented control */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-[14px] bg-white/[0.06] p-1", className)}>
      {options.map(([key, label]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={cn(
            "relative flex-1 rounded-[11px] px-3 py-1.5 text-[13px] font-semibold transition-all duration-300",
            value === key
              ? "bg-white/[0.14] text-white shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
              : "text-white/50 hover:text-white/80",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-[12px] font-medium uppercase tracking-wide text-white/35">
        {label}
        {hint && <span className="normal-case tracking-normal text-white/25">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-[14px] bg-white/[0.06] px-4 py-3 text-[15px] text-white outline-none transition-all duration-200 placeholder:text-white/25 focus:bg-white/[0.09] focus:shadow-[0_0_0_3px_rgba(10,132,255,0.25)]";

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="hairline flex items-center justify-between gap-4 py-3.5 last:border-0">
      <div>
        <div className="text-[15px] text-white">{label}</div>
        {description && <div className="mt-0.5 text-[12px] leading-relaxed text-white/40">{description}</div>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300",
          checked ? "bg-[#30d158]" : "bg-white/[0.16]",
        )}
      >
        <span
          className={cn(
            "absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-all duration-300",
            checked ? "left-[22px]" : "left-[2px]",
          )}
          style={{ transitionTimingFunction: "var(--ease-spring)" }}
        />
      </button>
    </div>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          /* clipboard may be blocked inside a sandboxed frame */
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      }}
      className="apple-button press inline-flex items-center gap-1.5 rounded-full bg-white/[0.09] px-2.5 py-1 text-[12px] font-medium text-white/80 hover:bg-white/[0.16] hover:text-white"
    >
      <Icon name={copied ? "check" : "copy"} size={12} />
      {copied ? "Copied" : label}
    </button>
  );
}

export function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <div className={cn("text-[17px] font-semibold", accent ? "text-[#6fb5ff]" : "text-white")}>{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/30">{label}</div>
    </div>
  );
}

export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onClick,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="apple-button press-sm flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.05]"
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] text-white">{title}</span>
        {subtitle && <span className="block truncate text-[12px] text-white/40">{subtitle}</span>}
      </span>
      {right}
    </button>
  );
}
