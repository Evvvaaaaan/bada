import { clockText, num } from "../data/oceanUi";

// 화면 오른쪽에 붙은 실시간 탭 (모바일은 오른쪽 아래 작은 단추)
export default function LiveTab({ latest }) {
    if (!latest) return null;

    return (
        <a href="#now"
           className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-buoy px-3.5 py-2 font-display text-[11px] tracking-[0.18em] text-white uppercase shadow-lg transition hover:brightness-110 md:top-1/2 md:right-0 md:bottom-auto md:-translate-y-1/2 md:rounded-none md:px-2.5 md:py-5 md:[writing-mode:vertical-rl]">
            <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden="true" />
            Live {clockText(latest.observedAt)} · {num(latest.waterTemp)}℃
        </a>
    );
}
