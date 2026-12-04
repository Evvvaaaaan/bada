import Reveal from "./Reveal";
import { STATION, beachImage, coordText, dateLabel, fallbackImage, metrics, num } from "../data/oceanUi";

const digits = { waveHeight: 2, windSpeed: 1, waterTemp: 1, tideLevel: 0 };

// 지금의 바다: 왼쪽 좁은 글 칸 + 실측값 4개, 오른쪽 큰 사진
export default function NowSection({ featured }) {
    const l = featured?.latest;

    return (
        <section id="now" data-nav-theme="light" className="bg-paper">
            <div className="grid md:grid-cols-12">
                <div className="px-4 py-20 sm:px-6 md:col-span-5 md:py-28 lg:col-span-4">
                    <h2 className="font-display text-sm tracking-[0.24em] text-ink uppercase">Now · 지금의 바다</h2>
                    <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">
                        {l
                            ? `${featured.name} 기준, 국립해양조사원 ${STATION.name}가 ${dateLabel(l.observedAt)}에 잰 실측값입니다. 예보가 아니며 30분마다 갱신됩니다.`
                            : "관측 정보를 불러오는 중입니다."}
                    </p>

                    <dl className="mt-10 border-t border-hair">
                        {metrics.map((m, i) => (
                            <Reveal key={m.key} delay={i * 90} className="flex items-baseline justify-between gap-4 border-b border-hair py-4">
                                <dt className="text-sm text-muted">
                                    <span className="mr-2 font-display text-[11px] tracking-[0.2em] uppercase">{m.en}</span>
                                    {m.label}
                                </dt>
                                <dd className="font-serif text-[32px] leading-none font-light tabular-nums">
                                    {num(l?.[m.key], digits[m.key])}
                                    <span className="ml-1 font-sans text-sm text-muted">{m.unit}</span>
                                </dd>
                            </Reveal>
                        ))}
                    </dl>
                    <p className="mt-4 text-xs leading-relaxed text-muted">파고는 조위관측소에서 측정하지 않아 표시되지 않습니다.</p>
                </div>

                <figure className="relative min-h-[440px] overflow-hidden md:col-span-7 lg:col-span-8">
                    {featured && (
                        <img src={beachImage(featured)} alt={featured.name} onError={fallbackImage}
                             className="absolute inset-0 h-full w-full object-cover" />
                    )}
                    <figcaption className="absolute bottom-5 left-5 font-display text-[11px] tracking-[0.2em] text-white uppercase drop-shadow">
                        [ {coordText(STATION)} ] · {STATION.code}
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
