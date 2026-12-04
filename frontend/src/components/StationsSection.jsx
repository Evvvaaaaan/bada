import { ArrowRight } from "lucide-react";
import useBeachDetails from "../hooks/useBeachDetails";
import { beachImage, coordText, fallbackImage, regionName, romanName } from "../data/oceanUi";

// 관측 지점: 바다 사진 위로 해변별 카드가 가로로 흐른다. 카드마다 좌표와 관측소 코드
export default function StationsSection({ beaches }) {
    const details = useBeachDetails(beaches);

    return (
        <section id="stations" className="relative overflow-hidden bg-abyss py-24 text-white md:py-32">
            <img src="/images/ocean-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-sea/30 mix-blend-multiply" />

            <div className="relative px-4 sm:px-6">
                <p className="font-script text-xl italic text-white/85">Where we measure</p>
                <h2 className="mt-2 font-serif text-[40px] leading-none font-light sm:text-[56px] md:text-[72px]">관측 지점</h2>
            </div>

            <div className="relative mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 sm:px-6"
                 tabIndex={0} aria-label="해변별 관측 지점 (가로로 넘겨 보기)">
                {beaches.map(beach => {
                    const d = details[beach.id];
                    return (
                        <article key={beach.id} className="w-[84vw] max-w-[520px] shrink-0 snap-start bg-paper/92 text-ink backdrop-blur-sm sm:w-[460px]">
                            <div className="px-7 pt-8 text-center">
                                <h3 className="font-script text-[40px] leading-none font-light tracking-[0.06em] uppercase">{romanName(beach)}</h3>
                                <p className="mt-2 text-sm text-muted">{beach.name} · {regionName(beach.region)}</p>
                                <p className="mx-auto mt-4 min-h-12 max-w-sm text-sm leading-relaxed text-ink/80">{d?.description ?? " "}</p>
                            </div>
                            <img src={beachImage(beach)} alt={beach.name} onError={fallbackImage} className="mt-6 h-56 w-full object-cover" />
                            <div className="flex items-center justify-between gap-3 px-7 py-4 font-display text-[11px] tracking-[0.16em] text-muted uppercase">
                                <span>{d ? `[ ${coordText(d)} ]` : "[ 좌표 불러오는 중 ]"}</span>
                                <a href={`#beach/${beach.id}`} className="inline-flex items-center gap-1.5 text-ink hover:text-buoy" aria-label={`${beach.name} 상세 관측 보기`}>
                                    {d?.tideStationCode ?? "—"} <ArrowRight size={13} />
                                </a>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
