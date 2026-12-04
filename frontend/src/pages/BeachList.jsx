import { Search } from "lucide-react";
import BeachCard from "../components/BeachCard";
import "../BeachList.css";

export default function BeachList({
                                      beaches,
                                      region,
                                      setRegion,
                                      keyword,
                                      setKeyword,
                                      favoriteIds = [],
                                      onToggleFavorite,
                                      favoriteBusy
                                  }) {
    const filtered = beaches.filter(b =>
        (region === "ALL" || b.region === region) &&
        b.name.replace(/\s/g, "").includes(
            keyword.replace(/\s/g, "")
        )
    );

    return (
        <section id="beaches" className="beach-section">
            <div className="beach-container">

                <div className="beach-section-header">
                    <p className="beach-eyebrow">
                        01 / EXPLORE THE COAST
                    </p>
                    <h2>당신의 다음 바다.</h2>
                    <p className="beach-description">
                        포항의 해변과 최근 관측 정보를 한눈에.
                    </p>
                </div>

                <div className="beach-toolbar">
                    <div className="region-filters">
                        {[
                            ["ALL", "전체"],
                            ["BUK", "북구"],
                            ["NAM", "남구"]
                        ].map(([id, label]) => (
                            <button
                                type="button"
                                key={id}
                                className={region === id ? "active" : ""}
                                aria-pressed={region === id}
                                onClick={() => setRegion(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <label className="beach-search">
                        <Search size={18} />

                        <input
                            value={keyword}
                            onChange={e => setKeyword(e.target.value)}
                            placeholder="해변 이름 검색"
                            aria-label="해변 이름 검색"
                        />
                    </label>
                </div>

                <p className="beach-result-count" aria-live="polite">
                    총 {filtered.length}개의 해변
                </p>

                {filtered.length ? (
                    <div className="beach-grid">
                        {filtered.map(beach => (
                            <BeachCard
                                key={beach.id}
                                beach={beach}
                                isFavorite={favoriteIds.includes(beach.id)}
                                onToggleFavorite={onToggleFavorite}
                                favoriteBusy={favoriteBusy}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="beach-empty">
                        표시할 해변이 없습니다.
                    </div>
                )}
            </div>
        </section>
    );
}