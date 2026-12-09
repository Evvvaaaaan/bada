import { useEffect, useState } from "react";
import { BarChart3, List } from "lucide-react";
import { metrics, timeText, valueText } from "../data/oceanUi";
import { api } from "../api/client";

// 밑줄로 선택 상태를 보여주는 글자 탭
const tab = "relative inline-flex items-center gap-1.5 pb-1.5 text-sm text-muted transition hover:text-ink aria-pressed:text-ink aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:bottom-0 aria-pressed:after:h-0.5 aria-pressed:after:bg-ink";
const cell = "border-b border-hair py-3.5 pr-8";

function Trend({ rows, metric }) {
    const sorted = [...rows].reverse().filter(r => Number.isFinite(r[metric.key]));
    if (sorted.length < 2) return <p className="py-16 text-center text-muted">그래프를 표시할 관측값이 부족합니다.</p>;
    const low = Math.min(...sorted.map(r => r[metric.key]));
    const high = Math.max(...sorted.map(r => r[metric.key]));
    const pad = Math.max((high - low) * .15, .1);
    const min = low - pad, max = high + pad;
    const points = sorted.map((r, i) => ({ x: 54 + i * 660 / (sorted.length - 1), y: 20 + (max - r[metric.key]) / (max - min) * 150, r }));
    const path = points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    return <div className="overflow-x-auto"><svg className="mt-8 mb-2 block max-h-[320px] w-full min-w-[440px] [&_text]:fill-muted [&_text]:text-[11px] [&_text]:tabular-nums" viewBox="0 0 760 210" role="img" aria-label={`${metric.label} 최근 관측값 그래프`}>
        {[0, 1, 2, 3].map(i => { const y = 20 + i * 50; return <g key={i}><line x1="54" x2="714" y1={y} y2={y} stroke="#14233a" strokeOpacity=".08"/><text x="44" y={y + 4} textAnchor="end">{(max - (max-min)*i/3).toFixed(1)}</text></g>; })}
        <path d={path} stroke="#14233a" strokeWidth="1.6" fill="none" strokeLinejoin="round"/>
        {points.map((p, i) => <g key={p.r.id}><circle cx={p.x} cy={p.y} r={i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? "#e8622c" : "#fbfaf7"} stroke={i === points.length - 1 ? "#e8622c" : "#14233a"} strokeWidth="1.4"><title>{timeText(p.r.observedAt)} / {valueText(p.r, metric)}</title></circle>{i % 2 === 0 && <text x={p.x} y="198" textAnchor="middle">{p.r.observedAt.slice(11,16)}</text>}</g>)}
    </svg></div>;
}
export function ObservationTable({ rows, showBeach = false }) {
    if (!rows.length) return <p className="py-16 text-center text-muted">조건에 맞는 관측 기록이 없습니다.</p>;
    const th = `${cell} border-ink/20 text-left font-display text-[11px] font-normal tracking-[0.18em] text-muted uppercase`;
    return <div className="mt-8 overflow-x-auto"><table className="w-full border-collapse text-sm whitespace-nowrap tabular-nums"><thead><tr>{showBeach && <th className={th} scope="col">해변</th>}<th className={th} scope="col">관측 시각 (KST)</th>{metrics.map(m => <th className={th} scope="col" key={m.key}>{m.label} ({m.unit})</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.id}>{showBeach && <td className={cell}>{r.beachName}</td>}<td className={cell}>{timeText(r.observedAt)}</td>{metrics.map(m => <td className={cell} key={m.key}>{r[m.key] ?? "—"}</td>)}</tr>)}</tbody></table></div>;
}
export default function ObservationPanel({ beach }) {
    const [key, setKey] = useState("waveHeight");
    const [view, setView] = useState("chart");
    const [rows, setRows] = useState([]);
    const [status, setStatus] = useState("loading");
    useEffect(() => {
        let alive = true;
        api.observations(beach.id)
            .then(page => {
                if (!alive) return;
                setRows(page.content);
                setStatus("ok");
                // 값이 있는 첫 항목(예: 조위관측소는 파고가 없음)을 기본 그래프로 보여준다
                const first = metrics.find(m => page.content.some(r => Number.isFinite(r[m.key])));
                if (first) setKey(first.key);
            })
            .catch(() => { if (alive) setStatus("error"); });
        return () => { alive = false; };
    }, [beach.id]);
    const metric = metrics.find(m => m.key === key);
    return <section className="bg-paper px-4 pb-24 sm:px-6" id="observations">
        <div className="mx-auto max-w-[1400px] border-t border-hair pt-16">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                <div>
                    <p className="font-display text-sm tracking-[0.24em] uppercase">Observation history</p>
                    <h2 className="mt-3 font-serif text-[32px] leading-tight font-light sm:text-[40px]">시간에 따른 바다의 변화</h2>
                    <p className="mt-2 text-sm text-muted">{status === "loading" ? "관측 기록을 불러오는 중…" : status === "error" ? "관측 기록을 불러오지 못했습니다." : `최근 ${rows.length}개 관측 기록 · 예보가 아닙니다.`}</p>
                </div>
                <div className="flex gap-6"><button className={tab} aria-pressed={view === "chart"} onClick={() => setView("chart")}><BarChart3 size={15}/> 그래프</button><button className={tab} aria-pressed={view === "table"} onClick={() => setView("table")}><List size={15}/> 표</button></div>
            </div>
            {view === "chart" && <><div className="mt-10 flex flex-wrap gap-6 border-b border-hair">{metrics.map(m => <button className={tab} key={m.key} aria-pressed={key === m.key} onClick={() => setKey(m.key)}>{m.label}</button>)}</div><Trend rows={rows} metric={metric}/><p className="text-xs text-muted">단위: {metric.unit} · 시각: KST · 주황색 점이 가장 최근 관측</p></>}
            {view === "table" && <ObservationTable rows={rows}/>}
        </div>
    </section>;
}
