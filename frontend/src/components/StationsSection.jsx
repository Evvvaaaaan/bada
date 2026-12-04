import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import useBeachDetails from "../hooks/useBeachDetails";
import usePinnedHorizontal from "../hooks/usePinnedHorizontal";
import { beachImage, coordText, fallbackImage, regionName, romanName } from "../data/oceanUi";

const pad = n => String(n).padStart(2, "0");

// 관측 지점: 넓은 화면에서는 섹션이 화면에 고정되고, 세로로 스크롤하면 해변 카드가 가로로 지나간다
// 좁은 화면·움직임 줄이기 설정에서는 손가락으로 넘기는 가로 목록
export default function StationsSection({ beaches }) {
    const details = useBeachDetails(beaches);
    const section = useRef(null);
    const track = useRef(null);
    const { pinned, progress } = usePinnedHorizontal(section, track, beaches.length);
    const current = beaches.length ? Math.round(progress * (beaches.length - 1)) + 1 : 0;

    return (
        <section id="stations" ref={section} data-nav-theme="dark" className="relative bg-abyss text-white">
            <div className={`relative overflow-hidden ${pinned ? "sticky top-0 h-screen" : ""}`}>
                <img src="/images/ocean-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
                <div className="absolute inset-0 bg-sea/30 mix-blend-multiply" />

                <div className={`relative flex flex-col ${pinned ? "h-full justify-center" : "py-24"}`}>
                    <div className="px-4 sm:px-6">
                        <p className="font-script text-xl italic text-white/85">Where we measure</p>
                        <h2 className="mt-2 font-serif text-[40px] leading-none font-light sm:text-[56px] md:text-[72px]">관측 지점</h2>
                    </div>

                    <div ref={track} data-lenis-prevent={pinned ? undefined : true}
                         className={`mt-10 flex gap-5 px-4 sm:px-6 ${pinned ? "w-max will-change-transform" : "snap-x snap-mandatory overflow-x-auto pb-6"}`}
                         tabIndex={pinned ? undefined : 0} aria-label="해변별 관측 지점">
                        {beaches.map(beach => {
                            const d = details[beach.id];
                            return (
                                <a key={beach.id} href={`#beach/${beach.id}`} data-cursor="자세히 보기"
                                   className="group block w-[84vw] max-w-[560px] shrink-0 snap-start bg-paper/92 text-ink backdrop-blur-sm sm:w-[460px] md:w-[540px]">
                                    <div className="px-7 pt-7 text-center">
                                        <h3 className="font-script text-[40px] leading-none font-light tracking-[0.06em] uppercase">{romanName(beach)}</h3>
                                        <p className="mt-2 text-sm text-muted">{beach.name} · {regionName(beach.region)}</p>
                                        <p className="mx-auto mt-3 min-h-12 max-w-sm text-sm leading-relaxed text-ink/80">{d?.description ?? " "}</p>
                                    </div>
                                    <div className="mt-5 h-[min(14rem,26vh)] overflow-hidden">
                                        <img src={beachImage(beach)} alt="" onError={fallbackImage}
                                             className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                                    </div>
                                    <div className="flex items-center justify-between gap-3 px-7 py-4 font-display text-[11px] tracking-[0.16em] text-muted uppercase">
                                        <span>{d ? `[ ${coordText(d)} ]` : "[ 좌표 불러오는 중 ]"}</span>
                                        <span className="inline-flex items-center gap-1.5 text-ink group-hover:text-buoy">
                                            {d?.tideStationCode ?? "—"} <ArrowRight size={13} />
                                        </span>
                                    </div>
                                </a>
                            );
                        })}
                    </div>

                    {pinned && beaches.length > 1 && (
                        <div className="mx-6 mt-10 flex items-center gap-5 font-display text-[11px] tracking-[0.2em] text-white/80 uppercase" aria-hidden="true">
                            <span>{pad(current)} / {pad(beaches.length)}</span>
                            <span className="h-px flex-1 bg-white/25">
                                <span className="block h-px bg-buoy" style={{ width: `${progress * 100}%` }} />
                            </span>
                            <span>Scroll</span>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
