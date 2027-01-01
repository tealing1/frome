import { useBrowser } from "../browser/store";
import { isInternal, isTonSite } from "../browser/url";
import { FromeMark, Icon } from "./Icon";

function TabFavicon({ url }: { url: string }) {
  if (isInternal(url)) {
    return (
      <span className="grid h-[18px] w-[18px] place-items-center rounded-[6px] bg-white/[0.12] text-[10px] text-white/80">
        ✦
      </span>
    );
  }
  if (isTonSite(url)) {
    return (
      <span className="grid h-[18px] w-[18px] place-items-center rounded-[6px] bg-gradient-to-br from-[#4fc3ff] to-[#5b5bf5] text-[9px] font-bold text-white">
        T
      </span>
    );
  }
  const host = url.replace(/^https?:\/\//, "").replace(/^www\./, "");
  return (
    <span className="grid h-[18px] w-[18px] place-items-center rounded-[6px] bg-white/[0.12] text-[10px] font-semibold uppercase text-white/70">
      {host.slice(0, 1) || "•"}
    </span>
  );
}

export function TabStrip() {
  const { state, selectTab, closeTab, openTab } = useBrowser();

  return (
    <div className="glass-thick flex h-[46px] shrink-0 items-center gap-1.5 border-b border-white/[0.06] px-2">
      <div className="ml-0.5 hidden shrink-0 items-center sm:flex">
        <FromeMark size={22} />
      </div>

      <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto py-1.5">
        {state.tabs.map((t) => {
          const active = t.id === state.activeId;
          return (
            <div
              key={t.id}
              onClick={() => selectTab(t.id)}
              onAuxClick={(e) => {
                if (e.button === 1) closeTab(t.id);
              }}
              title={t.url}
              className={`apple-button press group flex h-8 min-w-[110px] max-w-[190px] flex-1 cursor-default items-center gap-2 rounded-full px-3 text-[13px] ${
                active
                  ? "bg-white/[0.13] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_10px_rgba(0,0,0,0.35)]"
                  : "text-white/45 hover:bg-white/[0.07] hover:text-white/70"
              }`}
            >
              {t.loading ? (
                <span className="spin h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px] border-[#0a84ff]/25 border-t-[#0a84ff]" />
              ) : (
                <TabFavicon url={t.url} />
              )}
              <span className="truncate">{t.title || "New Tab"}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(t.id);
                }}
                aria-label="Close tab"
                className="press ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full text-white/40 opacity-0 transition-opacity hover:bg-white/15 hover:text-white group-hover:opacity-100 active:opacity-100"
              >
                <Icon name="close" size={11} strokeWidth={2.4} />
              </button>
            </div>
          );
        })}
        <button
          onClick={() => openTab()}
          aria-label="New tab"
          className="apple-button press grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/45 hover:bg-white/10 hover:text-white"
        >
          <Icon name="plus" size={15} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
