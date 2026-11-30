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
    const summary = [
        {
            label: "추천 해변",
            value: "영일대",
            sub: "가까운 도심형 해변",
        },
        {
            label: "현재 파고",
            value: "0.6m",
            sub: "영일대 기준",
            icon: <Waves size={18} />,
        },
        {
            label: "현재 수온",
            value: "14.2°C",
            sub: "예시 관측 데이터",
            icon: <Thermometer size={18} />,
        },
        {
            label: "현재 풍속",
            value: "3.2m/s",
            sub: "안정적인 수준",
            icon: <Wind size={18} />,
        },
    ];

    return (
        <section id="home" className="hero hero-upgraded">
            <div className="hero-overlay" />

            <div className="hero-content">
                <div className="hero-kicker">01 / EXPLORE THE COAST</div>

                <div className="hero-copy">
                    <p className="hero-location">
                        <MapPin size={16} />
                        POHANG / EAST SEA
                    </p>

                    <h1>
                        오늘,
                        <br />
                        당신이
                        <br />
                        바라던 바다
                    </h1>

                    <p className="hero-description">
                        포항의 해변과 최근 관측 정보를 한눈에 확인하세요.
                        <br />
                        오늘의 바다를 더 쉽고 감각적으로 탐색해 보세요.
                    </p>
                </div>

                <div className="hero-search-panel">
                    <div className="hero-search-top">
                        <div className="hero-search-box">
                            <label>해변 이름</label>
                            <div className="hero-input-wrap">
                                <Search size={20} />
                                <input
                                    type="text"
                                    placeholder="어떤 바다를 찾으세요?"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="hero-region-box">
                            <label>지역</label>
                            <select
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value)}
                            >
                                <option value="ALL">포항 전체</option>
                                <option value="BUK">북구</option>
                                <option value="NAM">남구</option>
                            </select>
                        </div>

                        <button className="hero-explore-button" onClick={onExplore}>
                            해변 탐색
                            <ArrowUpRight size={18} />
                        </button>
                    </div>

                    <div className="hero-search-note">
                        <Waves size={16} />
                        현재 화면은 예시 관측 데이터로 제공됩니다.
                    </div>
                </div>

                <div className="hero-summary-grid">
                    {summary.map((item, index) => (
                        <div key={index} className="hero-summary-card">
                            <div className="hero-summary-label">
                                {item.icon}
                                <span>{item.label}</span>
                            </div>
                            <strong>{item.value}</strong>
                            <p>{item.sub}</p>
                        </div>
                    ))}
                </div>

                <div className="hero-bottom-row">
                    <span>총 {beaches.length}개의 해변 · 예시 데이터</span>
                    <span>SCROLL TO EXPLORE ↓</span>
                </div>
            </div>
        </section>
    );
}

export default Hero;