import Swash from "./Swash";
import Reveal from "./Reveal";
import ScrubText from "./ScrubText";
import { num } from "../data/oceanUi";

// 최신 관측값으로 만든 한 문단. 스크롤하면 단어가 앞에서부터 차례로 진해진다
export default function Intro({ featured, beachCount }) {
    const l = featured?.latest;
    const first = l
        ? `지금 포항 앞바다의 수온은 ${num(l.waterTemp)}℃, 바람은 초속 ${num(l.windSpeed)}m, 조위는 ${l.tideLevel ?? "—"}cm입니다.`
        : "포항 앞바다의 관측 정보를 불러오고 있습니다.";

    return (
        <section data-nav-theme="light" className="bg-paper px-4 py-28 sm:px-6 md:py-44">
            <div className="mx-auto max-w-[900px]">
                <Reveal><Swash className="text-muted">Today&apos;s Sea</Swash></Reveal>
                <ScrubText
                    className="mt-8 font-serif text-[26px] leading-[1.42] font-light tracking-[-0.01em] text-ink sm:text-[34px] md:text-[44px]"
                    parts={[
                        { text: first },
                        { text: `${beachCount || "여러"}곳의 해변을 하나의 관측소가 30분마다 기록합니다.`, className: "text-muted/60" },
                    ]}
                />
            </div>
        </section>
    );
}
