import { useState } from "react";
import { Search } from "lucide-react";
import BeachCard from "../components/BeachCard";
import Swash from "../components/Swash";
import Reveal from "../components/Reveal";

const regions = [["ALL", "전체"], ["BUK", "북구"], ["NAM", "남구"]];

export default function BeachList({beaches, loading, error, onRetry, region, setRegion, keyword, setKeyword, favoriteIds = [], onToggleFavorite, favoriteBusy}) {
    const [activeId, setActiveId] = useState(null);
    const filtered = beaches.filter(b => (region === "ALL" || b.region === region)
        && b.name.replace(/\s/g, "").includes(keyword.replace(/\s/g, "")));
    // 펼친 해변이 필터로 빠지면 첫 번째 해변을 펼친다
    const active = filtered.some(b => b.id === activeId) ? activeId : filtered[0]?.id;

    return (
        <section id="beaches" data-nav-theme="light" className="bg-paper px-4 pt-28 pb-24 sm:px-6 md:pt-36">
            <div className="mx-auto max-w-[1400px]">
                <Reveal className="flex flex-col items-center text-center">
                    <Swash className="text-muted">Our beaches</Swash>
                    <h2 className="mt-5 font-serif text-[44px] leading-none font-light tracking-[-0.02em] sm:text-[60px] md:text-[76px]">포항의 해변</h2>
                </Reveal>

                <div className="mt-14 flex flex-col gap-5 border-b border-hair pb-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex gap-6" role="group" aria-label="지역 선택">
                        {regions.map(([id, label]) => (
                            <button type="button" key={id} aria-pressed={region === id} onClick={() => setRegion(id)}
                                    className="relative pb-1 text-sm text-muted transition hover:text-ink aria-pressed:text-ink aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-3 aria-pressed:after:h-0.5 aria-pressed:after:bg-ink">
                                {label}
                            </button>
                        ))}
                    </div>
                    <label className="flex items-center gap-2.5 text-muted">
                        <Search size={16} />
                        <input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="해변 이름 검색" aria-label="해변 이름 검색"
                               className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70 sm:w-56" />
                    </label>
                </div>

                <p className="mt-4 mb-6 font-display text-[11px] tracking-[0.2em] text-muted uppercase" aria-live="polite">
                    {loading ? "불러오는 중…" : `총 ${filtered.length}개의 해변`}
                </p>

                {error ? (
                    <p className="py-10 text-sm text-muted">
                        {error}{" "}
                        <button type="button" className="ml-1 font-semibold text-ink underline" onClick={onRetry}>다시 시도</button>
                    </p>
                ) : loading ? (
                    <div className="h-[400px] animate-pulse bg-hair md:h-[580px]" />
                ) : filtered.length ? (
                    <div className="flex flex-col gap-3 md:h-[580px] md:flex-row md:gap-2">
                        {filtered.map(beach => (
                            <BeachCard
                                key={beach.id}
                                beach={beach}
                                active={beach.id === active}
                                onActivate={() => setActiveId(beach.id)}
                                isFavorite={favoriteIds.includes(beach.id)}
                                onToggleFavorite={onToggleFavorite}
                                favoriteBusy={favoriteBusy}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="py-10 text-sm text-muted">{beaches.length ? "검색 조건에 맞는 해변이 없습니다." : "등록된 해변이 없습니다."}</p>
                )}
            </div>
        </section>
    );
}
