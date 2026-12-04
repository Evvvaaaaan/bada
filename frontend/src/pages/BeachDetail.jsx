import { ArrowLeft, ArrowUpRight, MapPin, Waves, Wind, Thermometer, ArrowUpDown } from "lucide-react";
import { beachImage, fallbackImage, metrics, regionName, sourceLabel, timeText, valueText } from "../data/oceanUi";
import ObservationPanel from "../components/ObservationPanel";
const icons = [Waves, Wind, Thermometer, ArrowUpDown];
function BeachDetail({ beach, beaches }) {
    const latest = beach.latest;
    return (
        <main className="min-h-screen bg-surface px-[5%] pb-9 text-ink">
            <div className="mx-auto max-w-[1320px]">
                <nav className="flex items-center justify-between border-b border-line py-6 text-[13px] md:text-base"><a className="flex items-center gap-2" href="#beaches"><ArrowLeft size={18} /> 해변 탐색</a><a className="flex items-center gap-2 font-[750]" href="#home"><Waves size={22} /> 바라던 바다.</a></nav>
                <div className="flex flex-col items-stretch justify-between gap-6 pt-8.5 pb-5 md:flex-row md:items-end">
                    <div><p className="mb-2.5 text-[11px] font-[750] tracking-[0.16em] text-accent">POHANG / {regionName(beach.region)}</p><h1 className="mb-2.5 text-[clamp(32px,4vw,55px)] font-bold tracking-[-0.055em]">{beach.name}</h1><p className="flex items-center gap-2 text-sm leading-[1.6] text-muted"><MapPin size={16} /> 경상북도 포항시 {regionName(beach.region)}</p></div>
                    <label className="grid gap-2 text-xs text-muted">다른 해변 <select className="rounded-[10px] border border-edge bg-white p-3 text-sm text-ink" value={beach.id} onChange={e => window.location.hash = `beach/${e.target.value}`}>{beaches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                </div>
                <div className="mb-6 flex gap-6.5 border-b border-line"><a className="py-3 text-sm text-muted" href="#beaches">목록</a><span className="border-b-3 border-sea py-3 text-sm font-bold text-ink">최신 관측</span><button type="button" className="py-3 text-sm text-muted" onClick={() => document.getElementById("observations")?.scrollIntoView({behavior:"smooth"})}>관측 기록</button></div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.35fr_1fr]">
                    <figure className="relative min-h-[235px] overflow-hidden rounded-2xl bg-[#d6e8ef] md:min-h-[370px]"><img className="absolute h-full w-full object-cover" src={beachImage(beach)} alt={beach.name} onError={fallbackImage} /><figcaption className="absolute bottom-3.5 left-3.5 rounded-md bg-[#0a243bc9] px-3 py-2 text-[11px] tracking-[0.08em] text-white">POHANG COAST / 해변 사진</figcaption></figure>
                    <section className="rounded-2xl border border-line bg-white p-5 md:p-7">
                        <p className="mb-2.5 text-[11px] font-[750] tracking-[0.16em] text-accent">CURRENT CONDITIONS</p><h2 className="mb-2.25 text-[25px] font-bold tracking-[-0.04em]">지금, 바다의 상태</h2>
                        <p className="text-sm leading-[1.6] text-muted">{timeText(latest?.observedAt)}{latest ? ` · ${sourceLabel(latest.source)}` : ""}</p>
                        <div className="mt-5.5 grid grid-cols-2">{metrics.map((m, i) => {const Icon = icons[i]; return <div className="border-t border-line py-4.5 pr-2.5" key={m.key}><p className="mb-2.5 flex items-center gap-2 text-[13px] text-muted"><Icon size={18} />{m.label}</p><strong className="block text-[clamp(24px,3vw,42px)] tracking-[-0.055em] tabular-nums">{valueText(latest, m)}</strong><small className="mt-1.5 block text-[9px] tracking-[0.12em] text-muted">{m.en}</small></div>;})}</div>
                        {!latest && <p className="text-sm leading-[1.6] text-muted">아직 관측 정보가 없습니다.</p>}
                    </section>
                </div>
                <ObservationPanel beach={beach} />
                <section className="mt-9"><h2 className="my-5 text-2xl font-bold">포항의 다른 해변</h2><div className="grid grid-cols-1 gap-3 md:grid-cols-3">{beaches.filter(b => b.id !== beach.id).map(b => <a className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 text-sm font-[650]" href={`#beach/${b.id}`} key={b.id}><img className="h-[54px] w-[72px] rounded-lg object-cover" src={beachImage(b)} alt="" onError={fallbackImage} /><span>{b.name}</span><ArrowUpRight className="ml-auto shrink-0" size={18} /></a>)}</div></section>
                <footer className="mt-9 border-t border-line pt-5.5 text-xs text-muted">바라던 바다. · 포항 해양 관측 정보 서비스</footer>
            </div>
        </main>
    );
}
export default BeachDetail;
