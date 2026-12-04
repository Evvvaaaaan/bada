import { Thermometer, Waves, MapPin, ArrowUpRight } from "lucide-react";
import { beachImage, fallbackImage, regionName, timeText } from "../data/oceanUi";
function BeachCard({ beach }) {
    const latest = beach.latest;
    const metric = "flex flex-wrap items-center gap-1 text-muted";
    const value = "block basis-full text-[23px] text-ink tabular-nums";
    return (
        <a className="group block overflow-hidden rounded-[14px] border border-line bg-white transition-[transform,box-shadow] duration-250 hover:-translate-y-1 hover:shadow-[0_12px_28px_#173c5018] motion-reduce:transition-none motion-reduce:hover:translate-y-0" href={`#beach/${beach.id}`} aria-label={`${beach.name} 상세 관측 정보`}>
            <div className="relative h-[210px] overflow-hidden bg-[#d6e8ef] sm:h-[190px]">
                <img className="h-full w-full object-cover transition-transform duration-400 group-hover:scale-104 motion-reduce:transition-none motion-reduce:group-hover:scale-100" src={beachImage(beach)} alt={beach.name} onError={fallbackImage} />
                <span className="absolute top-3 left-3 flex items-center gap-1 rounded-[20px] bg-white/94 px-2.25 py-1.5 text-[11px] text-[#14394c]"><MapPin size={13} />{regionName(beach.region)}</span>
            </div>
            <div className="p-4">
                <div className="mb-3.25 flex items-center justify-between gap-2"><h3 className="text-lg font-bold tracking-[-0.045em]">{beach.name}</h3><ArrowUpRight className="shrink-0 text-accent" size={20} /></div>
                {latest ? <>
                    <div className="grid grid-cols-2 gap-2.5 border-t border-line pt-3.25">
                        <div className={metric}><Thermometer size={18} /><span className="text-xs">수온</span><strong className={value}>{latest.waterTemp == null ? "—" : `${latest.waterTemp}°C`}</strong></div>
                        <div className={metric}><Waves size={18} /><span className="text-xs">파고</span><strong className={value}>{latest.waveHeight == null ? "—" : `${latest.waveHeight}m`}</strong></div>
                    </div>
                    <p className="mt-3.5 text-[11px] text-muted">최근 관측: {timeText(latest.observedAt)}</p>
                </> : <p className="py-[15px] text-sm text-muted">아직 관측 정보가 없습니다.</p>}
            </div>
        </a>
    );
}
export default BeachCard;
