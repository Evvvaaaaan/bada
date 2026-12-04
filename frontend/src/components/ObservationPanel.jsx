import { useEffect, useState } from "react";
import { BarChart3, List } from "lucide-react";
import { metrics, timeText, valueText } from "../data/oceanUi";
import { api } from "../api/client";

const chip = "inline-flex items-center gap-1.5 rounded-lg border border-edge bg-surface px-3.75 py-2.25 text-[13px] text-chip aria-pressed:border-deep aria-pressed:bg-deep aria-pressed:text-white";
const cell = "border-b border-line px-4 py-3.5";

function Trend({ rows, metric }) {
    const sorted = [...rows].reverse().filter(r => Number.isFinite(r[metric.key]));
    if (sorted.length < 2) return <p className="px-3 py-7 text-center text-muted">그래프를 표시할 관측값이 부족합니다.</p>;
    const low = Math.min(...sorted.map(r => r[metric.key]));
    const high = Math.max(...sorted.map(r => r[metric.key]));
    const pad = Math.max((high - low) * .15, .1);
    const min = low - pad, max = high + pad;
    const points = sorted.map((r, i) => ({ x: 54 + i * 660 / (sorted.length - 1), y: 20 + (max - r[metric.key]) / (max - min) * 150, r }));
    const path = points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    return <div className="overflow-x-auto"><svg className="mt-5 mb-2 block max-h-[310px] w-full min-w-[440px] [&_text]:fill-[#557386] [&_text]:text-[11px] [&_text]:tabular-nums" viewBox="0 0 760 210" role="img" aria-label={`${metric.label} 최근 관측값 그래프`}>
        <defs><linearGradient id="ocean-trend" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0d91bb" stopOpacity=".22"/><stop offset="1" stopColor="#0d91bb" stopOpacity="0"/></linearGradient></defs>
        {[0, 1, 2, 3].map(i => { const y = 20 + i * 50; return <g key={i}><line x1="54" x2="714" y1={y} y2={y} stroke="#dce6ed" strokeDasharray="4 5"/><text x="44" y={y + 4} textAnchor="end">{(max - (max-min)*i/3).toFixed(1)}</text></g>; })}
        <path d={`${path} L714,170 L54,170 Z`} fill="url(#ocean-trend)"/><path d={path} stroke="#087eaa" strokeWidth="3" fill="none" strokeLinejoin="round"/>
        {points.map(p => <g key={p.r.id}><circle cx={p.x} cy={p.y} r="5" fill="#087eaa" stroke="white" strokeWidth="2"><title>{timeText(p.r.observedAt)} / {valueText(p.r, metric)}</title></circle><text x={p.x} y="194" textAnchor="middle">{p.r.observedAt.slice(11,16)}</text></g>)}
    </svg></div>;
}
export function ObservationTable({ rows, showBeach = false }) {
    if (!rows.length) return <p className="px-3 py-7 text-center text-muted">조건에 맞는 관측 기록이 없습니다.</p>;
    return <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm whitespace-nowrap tabular-nums"><thead><tr>{showBeach && <th className={`${cell} bg-[#edf4f8] font-[650] text-chip`} scope="col">해변</th>}<th className={`${cell} bg-[#edf4f8] font-[650] text-chip`} scope="col">관측 시각 (KST)</th>{metrics.map(m => <th className={`${cell} bg-[#edf4f8] font-[650] text-chip`} scope="col" key={m.key}>{m.label} ({m.unit})</th>)}</tr></thead>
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
    return <section className="my-7 rounded-2xl border border-line bg-white p-4.5 text-ink md:p-7" id="observations">
        <div className="mb-5 flex flex-col items-start justify-between gap-4.5 md:flex-row"><div><p className="mb-2.5 text-[11px] font-[750] tracking-[0.16em] text-accent">OBSERVATION HISTORY</p><h2 className="mb-2 text-[22px] font-bold tracking-[-0.04em] md:text-[25px]">시간에 따른 바다의 변화</h2><p className="text-sm leading-[1.6] text-muted">{status === "loading" ? "관측 기록을 불러오는 중…" : status === "error" ? "관측 기록을 불러오지 못했습니다." : `최근 ${rows.length}개 관측 기록 · 예보가 아닙니다.`}</p></div><div className="flex flex-wrap gap-1.5"><button className={chip} aria-pressed={view === "chart"} onClick={() => setView("chart")}><BarChart3 size={16}/> 그래프</button><button className={chip} aria-pressed={view === "table"} onClick={() => setView("table")}><List size={16}/> 표</button></div></div>
        {view === "chart" && <><div className="flex flex-wrap gap-1.5">{metrics.map(m => <button className={chip} key={m.key} aria-pressed={key === m.key} onClick={() => setKey(m.key)}>{m.label}</button>)}</div><Trend rows={rows} metric={metric}/><p className="text-sm leading-[1.6] text-muted">단위: {metric.unit} · 시각: KST</p></>}
        {view === "table" && <ObservationTable rows={rows}/>}
    </section>;
}
