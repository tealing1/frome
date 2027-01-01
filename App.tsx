import { useEffect } from "react";
import { BookmarksBar, Toolbar } from "./components/Toolbar";
import { Content } from "./components/Content";
import { MobileNav, Toasts } from "./components/Overlays";
import { TabStrip } from "./components/TabStrip";
import { BrowserProvider, useBrowser } from "./browser/store";
import { TonProvider } from "./ton/wallet";
import { applyRuntime } from "./runtime";
import { initAppleButtons } from "./ui/appleButtons";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        setHeaderColor?: (color: string) => void;
        setBackgroundColor?: (color: string) => void;
        initDataUnsafe?: { user?: { first_name?: string; username?: string } };
        colorScheme?: string;
      };
    };
  }
}

function useTelegram() {
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.("#080c11");
      tg.setBackgroundColor?.("#0b1017");
    } catch {
      /* not in Telegram — plain web */
    }
  }, []);
}

function useShortcuts() {
  const { openTab, closeTab, tab, navigate, back, forward, reload } = useBrowser();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "t") {
        e.preventDefault();
        openTab();
      } else if (mod && e.key.toLowerCase() === "w") {
        e.preventDefault();
        if (tab) closeTab(tab.id);
      } else if (mod && e.key.toLowerCase() === "h") {
        e.preventDefault();
        navigate("frome://history");
      } else if (mod && e.key.toLowerCase() === "r") {
        e.preventDefault();
        reload();
      } else if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      } else if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        forward();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openTab, closeTab, tab, navigate, back, forward, reload]);
}

function Shell() {
  useTelegram();
  useShortcuts();

  const { state } = useBrowser();
  useEffect(() => {
    applyRuntime(state.settings);
  }, [state.settings.proxyUrl, state.settings.tonapiKey]);

  useEffect(() => initAppleButtons(), []);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#080c11] text-slate-100 antialiased">
      <TabStrip />
      <Toolbar />
      <BookmarksBar />
      <main className="relative flex-1 overflow-hidden">
        <Content />
      </main>
      <MobileNav />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <TonProvider>
      <BrowserProvider>
        <Shell />
      </BrowserProvider>
    </TonProvider>
  );
}
