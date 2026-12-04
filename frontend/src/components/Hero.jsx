import {
    ArrowUpRight,
    MapPin,
    Search,
    Thermometer,
    Waves,
    Wind,
} from "lucide-react";

function Hero({
                  searchTerm,
                  setSearchTerm,
                  selectedRegion,
                  setSelectedRegion,
                  onExplore,
                  beaches,
              }) {
    // 영일대(없으면 관측값이 있는 첫 해변)의 최신 관측값으로 요약 카드를 만든다
    const featured = beaches.find(b => b.latest && b.name.includes("영일대")) || beaches.find(b => b.latest);
    const latest = featured?.latest;
    const shortName = featured ? featured.name.replace(/\s*해수욕장$/, "") : "—";
    const show = (value, unit) => (value == null ? "—" : `${value}${unit}`);
    const summary = [
        {
            label: "기준 해변",
            value: shortName,
            sub: featured ? "가장 최근 관측 기준" : "관측 정보 없음",
        },
        {
            label: "현재 파고",
            value: show(latest?.waveHeight, "m"),
            sub: `${shortName} 기준`,
            icon: <Waves size={18} />,
        },
        {
            label: "현재 수온",
            value: show(latest?.waterTemp, "°C"),
            sub: latest ? latest.observedAt.replace("T", " ").slice(0, 16) : "관측 정보 없음",
            icon: <Thermometer size={18} />,
        },
        {
            label: "현재 풍속",
            value: show(latest?.windSpeed, "m/s"),
            sub: `${shortName} 기준`,
            icon: <Wind size={18} />,
        },
    ];

    return (
        <section id="home" className="bg-hero relative min-h-screen overflow-hidden bg-cover bg-center pt-30 pb-15 md:pt-35">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_35%,rgba(255,255,255,0.08),transparent_35%)]" />

            <div className="relative z-2 mx-auto flex w-[calc(100%-24px)] flex-col gap-7.5 text-white sm:w-[min(1280px,calc(100%-48px))]">
                <div className="mt-7.5 text-[0.82rem] tracking-[0.24em] text-[rgba(223,238,248,0.9)] sm:text-[0.98rem]">01 / EXPLORE THE COAST</div>

                <div className="max-w-[780px]">
                    <p className="mt-4 mb-4.5 flex items-center gap-2 tracking-[0.18em] text-[rgba(228,239,246,0.92)]">
                        <MapPin size={16} />
                        POHANG / EAST SEA
                    </p>

                    <h1 className="max-w-[820px] text-[clamp(2.8rem,11vw,4.4rem)] leading-[1.04] font-extrabold tracking-[-0.05em] md:text-[clamp(3.4rem,6.6vw,5.8rem)] md:leading-[1.02]">
                        오늘,
                        <br />
                        당신이
                        <br />
                        바라던 바다
                    </h1>

                    <p className="mt-7 mb-5 text-[1.05rem] leading-[1.75] text-[rgba(236,244,248,0.9)] md:text-[1.28rem]">
                        포항의 해변과 최근 관측 정보를 한눈에 확인하세요.
                        <br />
                        오늘의 바다를 더 쉽고 감각적으로 탐색해 보세요.
                    </p>
                </div>

                <div className="w-full max-w-[960px] rounded-[22px] border border-white/18 bg-[rgba(151,177,191,0.22)] p-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.16)] backdrop-blur-[18px] sm:rounded-[28px] sm:p-5">
                    <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1.8fr_1fr_200px]">
                        <div className="flex flex-col gap-2 text-white">
                            <label className="text-[0.92rem] text-[rgba(236,244,248,0.9)]">해변 이름</label>
                            <div className="flex items-center gap-3 rounded-[20px] border border-white/14 bg-white/12 px-3.5 py-4 sm:p-4.5">
                                <Search size={20} />
                                <input
                                    className="w-full bg-transparent text-[1.05rem] text-white outline-none placeholder:text-[rgba(240,245,248,0.78)]"
                                    type="text"
                                    placeholder="어떤 바다를 찾으세요?"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 text-white">
                            <label className="text-[0.92rem] text-[rgba(236,244,248,0.9)]">지역</label>
                            <select
                                className="rounded-[20px] border border-white/14 bg-white/12 px-3.5 py-4 text-white outline-none *:text-[#111] sm:p-4.5"
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value)}
                            >
                                <option value="ALL">포항 전체</option>
                                <option value="BUK">북구</option>
                                <option value="NAM">남구</option>
                            </select>
                        </div>

                        <button className="flex h-full min-h-16 items-center justify-center gap-2.5 rounded-[22px] bg-white text-[1.2rem] font-bold text-navy lg:min-h-18" onClick={onExplore}>
                            해변 탐색
                            <ArrowUpRight size={18} />
                        </button>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2 text-[0.95rem] text-[rgba(240,245,248,0.88)]">
                        <Waves size={16} />
                        해변별 최신 관측 기록을 보여줍니다.
                    </div>
                </div>

                <div className="grid w-full max-w-[1040px] grid-cols-1 gap-4.5 md:grid-cols-2 lg:grid-cols-4">
                    {summary.map((item, index) => (
                        <div key={index} className="rounded-[22px] border border-white/16 bg-white/10 p-5 text-white backdrop-blur-[14px]">
                            <div className="flex items-center gap-2 text-[0.9rem] text-[rgba(230,239,246,0.92)]">
                                {item.icon}
                                <span>{item.label}</span>
                            </div>
                            <strong className="mt-3.5 block text-[1.55rem] leading-[1.1] sm:text-[2rem]">{item.value}</strong>
                            <p className="mt-2 text-[0.95rem] text-[rgba(235,242,247,0.78)]">{item.sub}</p>
                        </div>
                    ))}
                </div>

                <div className="flex w-full max-w-[1040px] flex-col items-start gap-2.5 text-[0.92rem] tracking-[0.08em] text-[rgba(238,244,247,0.9)] md:flex-row md:items-center md:justify-between">
                    <span>총 {beaches.length}개의 해변</span>
                    <span>SCROLL TO EXPLORE ↓</span>
                </div>
            </div>
        </section>
    );
}

export default Hero;