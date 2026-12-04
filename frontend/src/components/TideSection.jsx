import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { api } from "../api/client";
import { STATION, clockText } from "../data/oceanUi";

// 최근 24시간(48건) 조위를 한 줄의 곡선으로. 최저·최고 지점에 부표색 점
export default function TideSection({ featured }) {
    const [rows, setRows] = useState([]);
    const [status, setStatus] = useState("loading");
    const beachId = featured?.id;

    useEffect(() => {
        if (!beachId) return;
        let alive = true;
        api.observations(beachId, 48)
            .then(page => { if (alive) { setRows(page.content); setStatus("ok"); } })
            .catch(() => { if (alive) setStatus("error"); });
        return () => { alive = false; };
    }, [beachId]);

    const points = [...rows].reverse().filter(r => Number.isFinite(r.tideLevel));
    const levels = points.map(r => r.tideLevel);
    const low = Math.min(...levels), high = Math.max(...levels);
    const span = Math.max(high - low, 1);
    const pos = (r, i) => ({
        x: points.length > 1 ? (i / (points.length - 1)) * 100 : 50,
        y: 12 + (1 - (r.tideLevel - low) / span) * 76,      // 위아래 12% 여백
    });
    const coords = points.map(pos);
    const path = coords.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    const lowIdx = levels.indexOf(low), highIdx = levels.indexOf(high);
    const hasChart = points.length >= 2;

    return (
        <section id="tide" data-nav-theme="dark" className="bg-abyss px-4 py-24 text-white sm:px-6 md:py-36">
            <div className="mx-auto max-w-[1400px]">
                <h2 className="font-display text-sm tracking-[0.24em] text-white/70 uppercase">Tide · 바다의 숨</h2>

                <blockquote className="mt-8 max-w-4xl font-serif text-[26px] leading-[1.45] font-light sm:text-[34px] md:text-[42px]">
                    {status === "error" && "관측 기록을 불러오지 못했습니다."}
                    {status === "loading" && "관측 기록을 불러오는 중입니다."}
                    {status === "ok" && (hasChart
                        ? <>“지난 하루, 포항의 바다는 최저 {low}cm에서 최고 {high}cm 사이를 오르내렸습니다.”</>
                        : "곡선을 그릴 만큼 관측 기록이 쌓이지 않았습니다.")}
                </blockquote>
                <p className="mt-5 text-sm text-white/55">
                    — 국립해양조사원 {STATION.name} ({STATION.code}) · 30분 간격 실측 조위
                </p>

                {hasChart && (
                    <figure className="mt-16">
                        <div className="relative h-[220px] border-y border-white/15 sm:h-[300px]">
                            <svg className="tide-draw absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none"
                                 role="img" aria-label={`최근 조위 곡선, 최저 ${low}cm, 최고 ${high}cm`}>
                                <path d={path} fill="none" stroke="currentColor"
                                      strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                            </svg>
                            {[[lowIdx, "최저"], [highIdx, "최고"]].map(([i, label]) => (
                                <div key={label} className="absolute -translate-x-1/2 -translate-y-1/2"
                                     style={{ left: `${coords[i].x}%`, top: `${coords[i].y}%` }}>
                                    <span className="block size-2.5 rounded-full bg-buoy ring-4 ring-buoy/25" />
                                    {/* 양 끝에 가까우면 라벨이 화면 밖으로 나가지 않게 한쪽으로 붙인다 */}
                                    <span className={`absolute whitespace-nowrap font-display text-[11px] tracking-[0.15em] text-white/80 ${label === "최고" ? "bottom-5" : "top-5"} ${coords[i].x < 20 ? "left-0" : coords[i].x > 80 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
                                        {label} {levels[i]}cm · {clockText(points[i].observedAt)}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <figcaption className="mt-3 flex justify-between font-display text-[11px] tracking-[0.15em] text-white/50">
                            <span>{points[0].observedAt.replace("T", " ").slice(5, 16)}</span>
                            <span>{points.at(-1).observedAt.replace("T", " ").slice(5, 16)} KST</span>
                        </figcaption>
                    </figure>
                )}

                {featured && (
                    <a href={`#beach/${featured.id}`} className="group mt-14 inline-flex items-center gap-3 border-b border-white/40 pb-1 text-sm transition hover:border-buoy">
                        {featured.name} 관측 기록 전체 보기
                        <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                    </a>
                )}
            </div>
        </section>
    );
}
