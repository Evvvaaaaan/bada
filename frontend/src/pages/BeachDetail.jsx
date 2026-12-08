import BeachPhotoGallery from "../components/BeachPhotoGallery";
import FavoriteButton from "../components/FavoriteButton";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Waves } from "lucide-react";
import { api } from "../api/client";
import { beachImage, coordText, dateLabel, fallbackImage, metrics, num, regionName, romanName, sourceLabel } from "../data/oceanUi";
import ObservationPanel from "../components/ObservationPanel";
import Footer from "../components/Footer";

const box = "rounded-[3px] bg-white/14 px-3.5 py-2 text-[13px] text-white backdrop-blur-md transition hover:bg-white/28";
const digits = { waveHeight: 2, windSpeed: 1, waterTemp: 1, tideLevel: 0 };

function BeachDetail({beach, beaches, isFavorite, onToggleFavorite, favoriteBusy}) {
    const [detail, setDetail] = useState(null);   // 좌표·설명·관측소 코드 (목록 API에는 없다)
    const latest = beach.latest;

    useEffect(() => {
        let alive = true;
        api.beach(beach.id).then(d => { if (alive) setDetail(d); }).catch(() => {});
        return () => { alive = false; };
    }, [beach.id]);

    const coords = coordText(detail);
    const others = beaches.filter(b => b.id !== beach.id);

    return (
        <>
            <section className="relative h-[86svh] min-h-[560px] overflow-hidden bg-abyss text-white">
                <img src={beachImage(beach)} alt={beach.name} onError={fallbackImage} className="hero-photo absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-abyss/50 via-abyss/5 to-abyss/65" />

                <nav className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
                    <a className={`${box} inline-flex items-center gap-1.5`} href="#beaches"><ArrowLeft size={15} /> 해변 목록</a>
                    <a href="#home" className="hidden flex-col items-center gap-1 text-white md:flex">
                        <Waves size={22} strokeWidth={1.5} />
                        <span className="text-[15px] font-semibold tracking-[0.08em]">바라던 바다.</span>
                    </a>
                    <label className="sr-only" htmlFor="beach-switch">다른 해변 보기</label>
                    <select id="beach-switch" value={beach.id} onChange={e => { window.location.hash = `beach/${e.target.value}`; }}
                            className={`${box} max-w-40 *:text-ink`}>
                        {beaches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </nav>

                <div className="absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-6">
                    <p className="font-script text-xl italic text-white/85">{regionName(beach.region)}, Pohang</p>
                    <h1 className="hero-word font-display text-[17vw] leading-[0.8] font-medium tracking-[-0.015em] uppercase md:text-[18vw]">
                        <span aria-hidden="true">{romanName(beach)}</span>
                        <span className="sr-only">{beach.name}</span>
                    </h1>
                    <div className="mt-4 flex flex-col gap-1.5 border-t border-white/30 pt-3 font-display text-[11px] tracking-[0.2em] text-white/75 uppercase md:flex-row md:justify-between">
                        <span>{beach.name}</span>
                        <span>{coords ? `[ ${coords} ]` : "[ — ]"}</span>
                        <span>Tide station {detail?.tideStationCode ?? "—"}</span>
                    </div>
                </div>
            </section>

            <section className="bg-paper px-4 py-20 sm:px-6 md:py-28">
                <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-12">
                    <div className="md:col-span-4">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="font-display text-sm tracking-[0.24em] uppercase">
                                Current · 지금, 바다의 상태
                            </h2>

                            <FavoriteButton
                                active={isFavorite}
                                disabled={favoriteBusy}
                                onClick={() => onToggleFavorite(beach.id)}
                            />
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-muted">
                            {latest ? `${dateLabel(latest.observedAt)} · ${sourceLabel(latest.source)}` : "아직 관측 정보가 없습니다."}
                        </p>
                        {detail?.description && (
                            <p className="mt-10 font-serif text-[26px] leading-snug font-light">{detail.description}</p>
                        )}
                    </div>

                    <dl className="grid grid-cols-2 self-start border-t border-l border-hair md:col-span-8 lg:grid-cols-4">
                        {metrics.map(m => (
                            <div key={m.key} className="border-r border-b border-hair p-5 sm:p-6">
                                <dt className="text-sm text-muted">
                                    <span className="block font-display text-[11px] tracking-[0.2em] uppercase">{m.en}</span>
                                    {m.label}
                                </dt>
                                <dd className="mt-6 font-serif text-[40px] leading-none font-light tabular-nums sm:text-5xl">
                                    {num(latest?.[m.key], digits[m.key])}
                                    <span className="ml-1 font-sans text-sm text-muted">{m.unit}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <ObservationPanel beach={beach} />

            <BeachPhotoGallery
                key={beach.id}
                beachId={beach.id}
                beachName={beach.name}
            />

            {others.length > 0 && (
                <section className="bg-paper px-4 pb-24 sm:px-6">
                    <div className="mx-auto max-w-[1400px] border-t border-hair pt-16">
                        <h2 className="font-serif text-[32px] font-light">포항의 다른 해변</h2>
                        <div className="mt-8 grid gap-3 md:grid-cols-3">
                            {others.map(b => (
                                <a key={b.id} href={`#beach/${b.id}`} data-cursor="자세히 보기" className="group relative block h-64 overflow-hidden bg-abyss text-white">
                                    <img src={beachImage(b)} alt="" onError={fallbackImage}
                                         className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-abyss/80 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                                        <span>
                                            <span className="block font-display text-[11px] tracking-[0.25em] text-white/70 uppercase">{romanName(b)}</span>
                                            <span className="font-serif text-2xl font-light">{b.name}</span>
                                        </span>
                                        <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <Footer />
        </>
    );
}

export default BeachDetail;
