
import { useState } from "react";
import { Search } from "lucide-react";
import BeachCard from "../components/BeachCard";
import "../BeachList.css";

function BeachList({ beaches }) {
    const [region, setRegion] = useState("ALL");
    const [keyword, setKeyword] = useState("");

    const filteredBeaches = beaches.filter((beach) => {
        const matchesRegion =
            region === "ALL" || beach.region === region;

        const matchesKeyword = beach.name
            .toLowerCase()
            .includes(keyword.trim().toLowerCase());

        return matchesRegion && matchesKeyword;
    });

    return (
        <section id="beaches" className="beach-section">
            <div className="beach-container">
                <div className="beach-section-header">
                    <p className="beach-eyebrow">
                        01 — EXPLORE THE COAST
                    </p>
                    <h2>당신의 다음 바다.</h2>
                    <p className="beach-description">
                        포항의 해변과 오늘의 바다 상태를 확인해 보세요.
                    </p>
                </div>

                <div className="beach-toolbar">
                    <div className="region-filters">
                        <button
                            className={region === "ALL" ? "active" : ""}
                            onClick={() => setRegion("ALL")}
                        >
                            전체
                        </button>

                        <button
                            className={region === "BUK" ? "active" : ""}
                            onClick={() => setRegion("BUK")}
                        >
                            북구
                        </button>

                        <button
                            className={region === "NAM" ? "active" : ""}
                            onClick={() => setRegion("NAM")}
                        >
                            남구
                        </button>
                    </div>

                    <div className="beach-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="해변 이름 검색"
                            aria-label="해변 이름 검색"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>
                </div>

                <p className="beach-result-count">
                    총 {filteredBeaches.length}개의 해변
                </p>

                {filteredBeaches.length > 0 ? (
                    <div className="beach-grid">
                        {filteredBeaches.map((beach) => (
                            <BeachCard key={beach.id} beach={beach} />
                        ))}
                    </div>
                ) : (
                    <div className="beach-empty">
                        검색 조건에 맞는 해변이 없습니다.
                    </div>
                )}
            </div>
        </section>
    );
}

export default BeachList;
