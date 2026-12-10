import FavoriteButton from "./FavoriteButton";
import { ArrowRight } from "lucide-react";
import {
    beachImage,
    dateLabel,
    fallbackImage,
    num,
    regionName,
    romanName
} from "../data/oceanUi";

// 가로 아코디언의 해변 카드
function BeachCard({
                       beach,
                       active,
                       onActivate,
                       isFavorite,
                       onToggleFavorite,
                       favoriteBusy
                   }) {
    const l = beach.latest;
    const folded = active
        ? ""
        : "md:pointer-events-none md:translate-y-4 md:opacity-0";

    return (
        <article
            onMouseEnter={onActivate}
            onFocus={onActivate}
            data-cursor={active ? "자세히 보기" : "펼치기"}
            onClick={() => {
                if (active) window.location.hash = `beach/${beach.id}`;
            }}
            style={{ flexGrow: active ? 5 : 1 }}
            className="relative h-[400px] cursor-pointer overflow-hidden bg-abyss text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] md:h-auto md:basis-0"
        >
            <img
                src={beachImage(beach)}
                alt={beach.name}
                onError={fallbackImage}
                className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                    active ? "" : "md:scale-110 md:opacity-55 md:blur-[6px]"
                }`}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-abyss/85 via-abyss/15 to-transparent" />

            <button
                type="button"
                onClick={onActivate}
                aria-expanded={active}
                className={`absolute inset-0 hidden items-end justify-center pb-8 transition md:flex ${
                    active ? "pointer-events-none opacity-0" : ""
                }`}
            >
                <span className="rotate-180 font-display text-sm tracking-[0.3em] uppercase [writing-mode:vertical-rl]">
                    {romanName(beach)}
                </span>

                <span className="sr-only">
                    {beach.name} 펼치기
                </span>
            </button>

            <div
                className={`absolute inset-x-0 bottom-0 p-6 transition duration-500 md:p-9 ${folded}`}
            >
                <p className="font-display text-[11px] tracking-[0.25em] text-white/70 uppercase">
                    {romanName(beach)} · {regionName(beach.region)}
                </p>

                {/* 해변 이름 및 즐겨찾기 버튼 */}
                <div className="mt-2 flex items-center justify-between gap-3">
                    <h3 className="min-w-0 font-serif text-[32px] leading-tight font-light sm:text-[40px]">
                        {beach.name}
                    </h3>

                    <div
                        className={`shrink-0 ${active ? "" : "md:hidden"}`}
                        data-cursor="즐겨찾기"
                    >
                        <FavoriteButton
                            active={isFavorite}
                            onPhoto
                            disabled={favoriteBusy}
                            onClick={() => onToggleFavorite(beach.id)}
                        />
                    </div>
                </div>

                {/* 해변 관측 정보 */}
                {l ? (
                    <>
                        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/90">
                            <span>수온 {num(l.waterTemp)}℃</span>

                            <span className="h-3 w-px bg-white/40" />

                            <span>풍속 {num(l.windSpeed)}m/s</span>

                            <span className="h-3 w-px bg-white/40" />

                            <span>조위 {l.tideLevel ?? "—"}cm</span>
                        </p>

                        <p className="mt-1 text-xs text-white/60">
                            {dateLabel(l.observedAt)} 관측
                        </p>
                    </>
                ) : (
                    <p className="mt-4 text-sm text-white/70">
                        아직 관측 정보가 없습니다.
                    </p>
                )}

                <a
                    href={`#beach/${beach.id}`}
                    className="group mt-6 inline-flex items-center gap-3 border-b border-white/50 pb-1 text-sm transition hover:border-buoy"
                >
                    상세 관측 보기

                    <ArrowRight
                        size={14}
                        className="transition group-hover:translate-x-1"
                    />
                </a>
            </div>
        </article>
    );
}

export default BeachCard;