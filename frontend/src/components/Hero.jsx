import { ArrowRight } from "lucide-react";
import { STATION, clockText, coordText, dateLabel } from "../data/oceanUi";

// 전면 바다 사진 + 큰 압축체 제목. 맨 아래 줄에 관측소 위치와 마지막 관측 시각
function Hero({ featured, beachCount }) {
    const latest = featured?.latest;

    return (
        <section id="home" data-nav-theme="dark" className="relative h-svh min-h-[620px] overflow-hidden bg-abyss text-white">
            <img src="/images/ocean-hero.jpg" alt="" className="hero-photo absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-abyss/50 via-abyss/5 to-abyss/60" />

            <div className="relative z-10 flex h-full flex-col justify-between px-4 pt-28 pb-5 sm:px-6 md:pt-36">
                <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
                    <p className="max-w-xs">
                        <span className="block font-script text-xl italic text-white/85">The East Sea, Pohang</span>
                        <span className="mt-2 block font-serif text-[26px] leading-snug font-light sm:text-[30px]">
                            오늘, 당신이<br />바라던 바다
                        </span>
                    </p>

                    <a href="#now" className="group flex w-fit min-w-56 items-end justify-between gap-8 border-t border-white/50 pt-3 text-sm">
                        <span>
                            <span className="block font-display text-[11px] tracking-[0.25em] text-white/70 uppercase">
                                Live · {clockText(latest?.observedAt)} KST
                            </span>
                            지금의 바다 보기
                        </span>
                        <ArrowRight size={16} className="mb-0.5 transition group-hover:translate-x-1" />
                    </a>
                </div>

                <div>
                    <h1 className="hero-word font-display text-[30vw] leading-[0.78] font-medium tracking-[-0.015em] uppercase md:text-[25vw]">
                        <span aria-hidden="true">Pohang</span>
                        <span className="sr-only">바라던 바다: 포항 바다 관측 정보</span>
                    </h1>
                    <div className="mt-4 flex flex-col gap-1.5 border-t border-white/30 pt-3 font-display text-[11px] tracking-[0.2em] text-white/75 uppercase md:flex-row md:justify-between">
                        <span>[ {coordText(STATION)} ]</span>
                        <span>{beachCount} beaches · Tide station {STATION.code}</span>
                        <span>{latest ? `Updated ${dateLabel(latest.observedAt)}` : "Loading observations"}</span>
                    </div>
                </div>
            </div>

            {/* 해무: 스크롤하면 안개 두 겹이 다른 속도로 올라와 다음 흰 섹션으로 이어진다 */}
            <div aria-hidden="true" className="fog fog-far pointer-events-none absolute inset-x-[-10%] -bottom-[25%] z-20 h-[90%]" />
            <div aria-hidden="true" className="fog fog-near pointer-events-none absolute inset-x-[-10%] -bottom-[10%] z-20 h-[80%]" />
        </section>
    );
}

export default Hero;
