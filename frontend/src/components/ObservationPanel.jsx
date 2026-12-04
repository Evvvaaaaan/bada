import { useEffect, useState } from "react";
import { BarChart3, List } from "lucide-react";
import { metrics, timeText, valueText } from "../data/oceanUi";
import { api } from "../api/client";
import "../ObservationPanel.css";

function Trend({ rows, metric }) {
    const sorted = [...rows].reverse().filter(r => Number.isFinite(r[metric.key]));
    if (sorted.length < 2) return <p className="op-empty">그래프를 표시할 관측값이 부족합니다.</p>;
    const low = Math.min(...sorted.map(r => r[metric.key]));
    const high = Math.max(...sorted.map(r => r[metric.key]));
    const pad = Math.max((high - low) * .15, .1);
    const min = low - pad, max = high + pad;
    const points = sorted.map((r, i) => ({ x: 54 + i * 660 / (sorted.length - 1), y: 20 + (max - r[metric.key]) / (max - min) * 150, r }));
    const path = points.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    return <div className="op-chart-scroll"><svg className="op-chart" viewBox="0 0 760 210" role="img" aria-label={`${metric.label} 최근 관측값 그래프`}>
        <defs><linearGradient id="ocean-trend" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0d91bb" stopOpacity=".22"/><stop offset="1" stopColor="#0d91bb" stopOpacity="0"/></linearGradient></defs>
        {[0, 1, 2, 3].map(i => { const y = 20 + i * 50; return <g key={i}><line x1="54" x2="714" y1={y} y2={y} stroke="#dce6ed" strokeDasharray="4 5"/><text x="44" y={y + 4} textAnchor="end">{(max - (max-min)*i/3).toFixed(1)}</text></g>; })}
        <path d={`${path} L714,170 L54,170 Z`} fill="url(#ocean-trend)"/><path d={path} stroke="#087eaa" strokeWidth="3" fill="none" strokeLinejoin="round"/>
        {points.map(p => <g key={p.r.id}><circle cx={p.x} cy={p.y} r="5" fill="#087eaa" stroke="white" strokeWidth="2"><title>{timeText(p.r.observedAt)} / {valueText(p.r, metric)}</title></circle><text x={p.x} y="194" textAnchor="middle">{p.r.observedAt.slice(11,16)}</text></g>)}
    </svg></div>;
}
export function ObservationTable({ rows, showBeach = false }) {
    if (!rows.length) return <p className="op-empty">조건에 맞는 관측 기록이 없습니다.</p>;
    return <div className="op-table-scroll"><table className="op-table"><thead><tr>{showBeach && <th scope="col">해변</th>}<th scope="col">관측 시각 (KST)</th>{metrics.map(m => <th scope="col" key={m.key}>{m.label} ({m.unit})</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.id}>{showBeach && <td>{r.beachName}</td>}<td>{timeText(r.observedAt)}</td>{metrics.map(m => <td key={m.key}>{r[m.key] ?? "—"}</td>)}</tr>)}</tbody></table></div>;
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
    return <section className="op-panel" id="observations">
        <div className="op-heading"><div><p className="od-kicker">OBSERVATION HISTORY</p><h2>시간에 따른 바다의 변화</h2><p className="od-muted">{status === "loading" ? "관측 기록을 불러오는 중…" : status === "error" ? "관측 기록을 불러오지 못했습니다." : `최근 ${rows.length}개 관측 기록 · 예보가 아닙니다.`}</p></div><div className="op-toggle"><button aria-pressed={view === "chart"} onClick={() => setView("chart")}><BarChart3 size={16}/> 그래프</button><button aria-pressed={view === "table"} onClick={() => setView("table")}><List size={16}/> 표</button></div></div>
        {view === "chart" && <><div className="op-metric-tabs">{metrics.map(m => <button key={m.key} aria-pressed={key === m.key} onClick={() => setKey(m.key)}>{m.label}</button>)}</div><Trend rows={rows} metric={metric}/><p className="od-muted">단위: {metric.unit} · 시각: KST</p></>}
        {view === "table" && <ObservationTable rows={rows}/>}
    </section>;
}
