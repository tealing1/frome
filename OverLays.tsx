import { useBrowser } from "../browser/store";
import { Icon } from "./Icon";
import { cn } from "../utils/cn";

export function Toasts() {
  const { state } = useBrowser();
  if (!state.toasts.length) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[70] flex flex-col items-center gap-2 px-4">
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "anim-slide-down glass-thick pointer-events-auto flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-medium shadow-[0_16px_40px_-12px_rgba(0,0,0,0.9)]",
            t.tone === "err"
              ? "border-[#ff453a]/40 text-[#ff9a93]"
              : t.tone === "info"
                ? "border-white/12 text-white/85"
                : "border-[#30d158]/40 text-[#7ee39a]",
          )}
        >
          <Icon
            name={t.tone === "err" ? "close" : "check"}
            size={13}
            strokeWidth={3}
            className={t.tone === "err" ? "text-[#ff9a93]" : t.tone === "info" ? "text-white/60" : "text-[#30d158]"}
          />
          {t.text}
        </div>
      ))}
    </div>
  );
}

const NAV = [
  { url: "frome://newtab", label: "Home", icon: "home" as const },
  { url: "frome://catalog", label: "Catalog", icon: "grid" as const },
  { url: "frome://wallet", label: "Wallet", icon: "wallet" as const },
  { url: "frome://history", label: "History", icon: "clock" as const },
  { url: "frome://settings", label: "Settings", icon: "settings" as const },
];

export function MobileNav() {
  const { tab, navigate } = useBrowser();
  const current = tab?.url ?? "";

  return (
    <nav className="glass-thick fixed inset-x-0 bottom-0 z-[60] flex border-t border-white/[0.08] pb-[env(safe-area-inset-bottom)] md:hidden">
      {NAV.map((item) => {
        const active = current.startsWith(item.url);
        return (
          <button
            key={item.url}
            onClick={() => navigate(item.url)}
            className={cn(
              "apple-button press flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2 text-[10px] font-medium transition-colors",
              active ? "text-[#0a84ff]" : "text-white/40",
            )}
          >
            <Icon name={item.icon} size={22} strokeWidth={active ? 2.4 : 1.9} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
