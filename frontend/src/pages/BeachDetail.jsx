import { ArrowLeft, ArrowUpRight, MapPin, Waves, Wind, Thermometer, ArrowUpDown } from "lucide-react";
import { beachImage, fallbackImage, metrics, regionName, timeText, valueText } from "../data/oceanUi";
import "../BeachDetail.css";
import ObservationPanel from "../components/ObservationPanel";
import FavoriteButton from "../components/FavoriteButton";
const icons = [Waves, Wind, Thermometer, ArrowUpDown];
function BeachDetail({
                         beach,
                         beaches,
                         isFavorite,
                         onToggleFavorite,
                         favoriteBusy
                     }) {
    const latest = beach.latest;
    return (
        <main className="ocean-detail">
            <div className="od-wrap">
                <nav className="od-nav"><a href="#beaches"><ArrowLeft size={18} /> 해변 탐색</a><a href="#home"><Waves size={22} /> 바라던 바다.</a></nav>
                <div className="od-heading">
                    <div><p className="od-kicker">POHANG / {regionName(beach.region)}</p><div className="od-title-row">
                        <h1>{beach.name}</h1>

                        <FavoriteButton
                            active={isFavorite}
                            disabled={favoriteBusy}
                            onClick={() => onToggleFavorite(beach.id)}
                        />
                    </div><p><MapPin size={16} /> 경상북도 포항시 {regionName(beach.region)}</p></div>
                    <label className="od-switch">다른 해변 <select value={beach.id} onChange={e => window.location.hash = `beach/${e.target.value}`}>{beaches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                </div>
                <div className="od-tabs"><a href="#beaches">목록</a><span>최신 관측</span><button type="button" onClick={() => document.getElementById("observations")?.scrollIntoView({behavior:"smooth"})}>관측 기록</button></div>
                <div className="od-split">
                    <figure className="od-photo"><img src={beachImage(beach)} alt={beach.name} onError={fallbackImage} /><figcaption>POHANG COAST / 해변 사진</figcaption></figure>
                    <section className="od-current">
                        <p className="od-kicker">CURRENT CONDITIONS</p><h2>지금, 바다의 상태</h2>
                        <p className="od-muted">{timeText(latest?.observedAt)} · 예시 데이터</p>
                        <div className="od-metrics">{metrics.map((m, i) => {const Icon = icons[i]; return <div key={m.key}><p><Icon size={18} />{m.label}</p><strong>{valueText(latest, m)}</strong><small>{m.en}</small></div>;})}</div>
                        {!latest && <p className="od-muted">아직 관측 정보가 없습니다.</p>}
                    </section>
                </div>
                <ObservationPanel beach={beach} />
                <section className="od-nearby"><h2>포항의 다른 해변</h2><div>{beaches.filter(b => b.id !== beach.id).map(b => <a href={`#beach/${b.id}`} key={b.id}><img src={beachImage(b)} alt="" onError={fallbackImage} /><span>{b.name}</span><ArrowUpRight size={18} /></a>)}</div></section>
                <footer className="od-footer">바라던 바다. · 포항 해양 관측 정보 서비스 · 현재 예시 데이터 제공</footer>
            </div>
        </main>
    );
}
export default BeachDetail;
