import { useEffect, useRef, useState } from "react";
import { useBrowser } from "../browser/store";
import { isInternal, isTonSite, shortAddress } from "../browser/url";
import { useAccount } from "../ton/hooks";
import { useWallet } from "../ton/wallet";
import { Icon } from "./Icon";

function NavButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: "back" | "forward" | "reload" | "home";
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="apple-button press grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/70 hover:bg-white/[0.12] hover:text-white disabled:pointer-events-none disabled:opacity-25"
    >
      <Icon name={icon} size={16} strokeWidth={2.2} />
    </button>
  );
}

function AddressBar() {
  const { tab, navigate, isBookmarked, toggleBookmark, state } = useBrowser();
  const [value, setValue] = useState(tab?.url ?? "");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(tab?.url ?? "");
  }, [tab?.url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(value);
    inputRef.current?.blur();
  };

  const url = tab?.url ?? "";
  const isTon = isTonSite(url);
  const secure = url.startsWith("https://");

  return (
    <form onSubmit={submit} className="flex flex-1 items-center gap-1.5">
      <div
        className={`flex h-9 flex-1 items-center gap-2 rounded-full px-3.5 transition-all duration-300 ${
          focused
            ? "bg-white/[0.13] shadow-[0_0_0_3px_rgba(10,132,255,0.3)]"
            : "bg-white/[0.07] hover:bg-white/[0.1]"
        }`}
      >
        <span
          className={`shrink-0 ${
            isTon || isInternal(url) ? "text-[#6fb5ff]" : secure ? "text-[#30d158]" : "text-white/35"
          }`}
        >
          <Icon name={isTon || isInternal(url) ? "sparkle" : secure ? "lock" : "globe"} size={13} />
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={(e) => {
            setFocused(true);
            e.currentTarget.select();
          }}
          onBlur={() => setFocused(false)}
          spellCheck={false}
          autoComplete="off"
          placeholder="Search or enter address"
          aria-label="Address bar"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-white outline-none placeholder:text-white/30"
        />
        {isTon && (
          <span className="hidden shrink-0 rounded-full bg-[#0a84ff]/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8fc7ff] sm:block">
            TON
          </span>
        )}
        {state.settings.blocker && !isInternal(url) && (
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#30d158]/15 px-2 py-0.5 text-[10px] font-medium text-[#5ee27c] sm:flex">
            <Icon name="shield" size={10} /> protected
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={toggleBookmark}
        aria-label="Bookmark this page"
        className={`apple-button press grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/10 ${
          isBookmarked ? "text-[#ffd60a]" : "text-white/45 hover:text-white"
        }`}
      >
        <Icon name={isBookmarked ? "star-filled" : "star"} size={16} />
      </button>
    </form>
  );
}

function WalletPill() {
  const { navigate } = useBrowser();
  const wallet = useWallet();
  const account = useAccount(wallet.address);

  if (!wallet.connected) {
    return (
      <button
        onClick={wallet.connect}
        className="apple-button press hidden h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#0a84ff] px-3 text-[13px] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(10,132,255,0.9)] hover:bg-[#3d9dff] md:flex"
      >
        <Icon name="wallet" size={14} />
        Connect
      </button>
    );
  }

  return (
    <button
      onClick={() => navigate("frome://wallet")}
      title={`${wallet.appName} · ${wallet.address}`}
      className="apple-button press hidden h-8 shrink-0 items-center gap-2 rounded-full bg-white/[0.08] px-2.5 text-[13px] hover:bg-white/[0.14] md:flex"
    >
      {wallet.appIcon ? (
        <img src={wallet.appIcon} alt="" className="h-5 w-5 rounded-full" />
      ) : (
        <Icon name="wallet" size={14} className="text-[#30d158]" />
      )}
      <span className="font-semibold text-white">
        {account.balance === null ? "···" : account.balance.toFixed(2)}
      </span>
      <span className="text-[11px] text-white/40">{shortAddress(wallet.address, 3, 3)}</span>
    </button>
  );
}

const MENU: {
  label: string;
  url: string;
  icon: "plus" | "grid" | "wallet" | "clock" | "star" | "settings" | "sparkle";
  hint?: string;
}[] = [
  { label: "New tab", url: "frome://newtab", icon: "plus", hint: "⌘T" },
  { label: "dApp catalog", url: "frome://catalog", icon: "grid" },
  { label: "frome Wallet", url: "frome://wallet", icon: "wallet" },
  { label: "History", url: "frome://history", icon: "clock", hint: "⌘H" },
  { label: "Bookmarks", url: "frome://bookmarks", icon: "star" },
  { label: "Settings", url: "frome://settings", icon: "settings" },
  { label: "About frome", url: "frome://about", icon: "sparkle" },
];

function MenuButton() {
  const { navigate, openTab, resetAll } = useBrowser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="frome menu"
        className={`apple-button press grid h-8 w-8 place-items-center rounded-full transition-colors ${
          open ? "bg-white/[0.14] text-white" : "bg-white/[0.06] text-white/70 hover:bg-white/[0.12]"
        }`}
      >
        <Icon name="menu" size={16} strokeWidth={2.2} />
      </button>
      {open && (
        <div className="anim-slide-down glass-thick absolute right-0 top-11 z-50 w-60 rounded-[20px] border border-white/10 p-1.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]">
          {MENU.map((item, i) => (
            <div key={item.url}>
              {i === 1 && <div className="my-1 h-px bg-white/[0.08]" />}
              <button
                onClick={() => {
                  if (item.url === "frome://newtab") openTab();
                  else navigate(item.url);
                  setOpen(false);
                }}
                className="apple-button press-sm flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[14px] text-white/85 transition-colors hover:bg-white/[0.08]"
              >
                <Icon name={item.icon} size={15} className="text-white/45" />
                <span className="flex-1">{item.label}</span>
                {item.hint && <span className="text-[11px] text-white/25">{item.hint}</span>}
              </button>
            </div>
          ))}
          <div className="my-1 h-px bg-white/[0.08]" />
          <button
            onClick={() => {
              resetAll();
              setOpen(false);
            }}
            className="apple-button press-sm flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[14px] text-[#ff7b72] transition-colors hover:bg-[#ff453a]/12"
          >
            <Icon name="trash" size={15} />
            Reset browser data
          </button>
        </div>
      )}
    </div>
  );
}

export function Toolbar() {
  const { canBack, canForward, back, forward, reload, home } = useBrowser();
  return (
    <div className="glass flex shrink-0 items-center gap-1.5 border-b border-white/[0.05] px-2.5 py-2">
      <div className="hidden items-center gap-1 sm:flex">
        <NavButton icon="back" label="Back" onClick={back} disabled={!canBack} />
        <NavButton icon="forward" label="Forward" onClick={forward} disabled={!canForward} />
        <NavButton icon="reload" label="Reload" onClick={reload} />
        <NavButton icon="home" label="Home" onClick={home} />
      </div>
      <AddressBar />
      <WalletPill />
      <MenuButton />
    </div>
  );
}

export function BookmarksBar() {
  const { state, navigate, removeBookmark } = useBrowser();
  if (!state.settings.showBookmarksBar || !state.bookmarks.length) return null;
  return (
    <div className="no-scrollbar flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-white/[0.05] bg-white/[0.02] px-2">
      {state.bookmarks.slice(0, 14).map((b) => (
        <div
          key={b.url}
          className="apple-button group flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] text-white/55 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <button onClick={() => navigate(b.url)} className="flex items-center gap-1.5">
            <span className="text-[10px] text-[#6fb5ff]">{b.url.startsWith("ton://") ? "T" : "◆"}</span>
            <span className="max-w-[140px] truncate">{b.title}</span>
          </button>
          <button
            onClick={() => removeBookmark(b.url)}
            className="press hidden text-white/30 hover:text-[#ff7b72] group-hover:block"
            aria-label="Remove bookmark"
          >
            <Icon name="close" size={10} strokeWidth={2.4} />
          </button>
        </div>
      ))}
    </div>
  );
}
