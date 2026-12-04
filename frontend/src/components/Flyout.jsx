import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { STATION, dateLabel, metrics, num } from "../data/oceanUi";
import { pauseScroll, resumeScroll } from "../lib/smoothScroll";

const digits = { waveHeight: 2, windSpeed: 1, waterTemp: 1, tideLevel: 0 };
const steps = [
    ["관측", `국립해양조사원 ${STATION.name}(${STATION.code})가 1분마다 수온·풍속·조위를 잽니다. 파고는 이 관측소에서 재지 않습니다.`],
    ["수집", "바라던 바다 서버가 30분마다 공공데이터 API(15155508)를 불러 30분 간격 값을 저장합니다. 서버가 쉬다 깨어나면 빠진 날짜를 최대 7일까지 채웁니다."],
    ["표시", "해변마다 가장 최근 관측값과 최근 24시간 기록을 보여줍니다. 모두 실제로 잰 값이며 예보가 아닙니다."],
];

// 오른쪽에서 열리는 관측 안내 패널. Esc, 배경 클릭, 닫기 탭으로 닫힌다
export default function Flyout({ open, onClose, latest }) {
    const panel = useRef(null);
    const closeBtn = useRef(null);

    useEffect(() => {
        if (!open) return;
        const opener = document.activeElement;
        pauseScroll();
        closeBtn.current?.focus();
        const onKey = e => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            resumeScroll();
            opener?.focus?.();
        };
    }, [open, onClose]);

    return (
        <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
            <div onClick={onClose}
                 className={`absolute inset-0 bg-abyss/30 backdrop-blur-md transition duration-500 ${open ? "opacity-100" : "opacity-0"}`} />

            <aside ref={panel} role="dialog" aria-modal="true" aria-labelledby="flyout-title" data-lenis-prevent
                   className={`absolute top-0 right-0 flex h-full w-[min(560px,100vw)] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] ${open ? "translate-x-0" : "translate-x-full"}`}>
                <button ref={closeBtn} type="button" onClick={onClose} tabIndex={open ? 0 : -1}
                        className="absolute top-1/2 -left-11 hidden -translate-y-1/2 items-center gap-2 bg-buoy px-2.5 py-5 font-display text-[11px] tracking-[0.2em] text-white uppercase [writing-mode:vertical-rl] md:flex">
                    닫기 <X size={13} />
                </button>

                <div className="h-full w-full overflow-y-auto bg-paper px-7 py-10 text-ink sm:px-10">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="font-script text-xl italic text-muted">How it works</p>
                            <h2 id="flyout-title" className="mt-1 font-serif text-[32px] font-light">관측 안내</h2>
                        </div>
                        <button type="button" onClick={onClose} tabIndex={open ? 0 : -1} aria-label="닫기" className="p-2 text-muted hover:text-ink md:hidden">
                            <X size={20} />
                        </button>
                    </div>

                    <ol className="mt-8 grid gap-3">
                        {steps.map(([title, text], i) => (
                            <li key={title} className="bg-ink/[0.04] p-5">
                                <p className="font-script text-lg italic">{i + 1}. {title}</p>
                                <p className="mt-2 text-sm leading-relaxed text-ink/80">{text}</p>
                            </li>
                        ))}
                    </ol>

                    <h3 className="mt-10 font-display text-[11px] tracking-[0.25em] text-muted uppercase">
                        지금 · {latest ? dateLabel(latest.observedAt) : "관측 정보 없음"}
                    </h3>
                    <dl className="mt-3 grid grid-cols-2 border-t border-l border-hair">
                        {metrics.map(m => (
                            <div key={m.key} className="border-r border-b border-hair p-4">
                                <dt className="text-xs text-muted">{m.label}</dt>
                                <dd className="mt-2 font-serif text-[28px] leading-none font-light tabular-nums">
                                    {num(latest?.[m.key], digits[m.key])}<span className="ml-1 font-sans text-xs text-muted">{m.unit}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <a href="#tide" onClick={onClose} tabIndex={open ? 0 : -1}
                       className="mt-8 inline-flex border-b border-ink/40 pb-1 text-sm hover:border-buoy">최근 24시간 조위 곡선 보기</a>
                </div>
            </aside>
        </div>
    );
}
