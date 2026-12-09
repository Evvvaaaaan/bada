import { useState } from "react";
import { Star } from "lucide-react";

// 즐겨찾기 버튼: 사진 위·종이 배경 위 어디서나 보이도록 반투명 유리 원 + 부표색 별
export default function FavoriteButton({
                                           active = false,
                                           onClick,
                                           disabled = false
                                       }) {
    // 새로 저장할 때만 별이 한 번 튀어 오르게 한다
    const [pop, setPop] = useState(false);

    return (
        <button
            type="button"
            aria-label={
                active ? "즐겨찾기 해제" : "즐겨찾기 등록"
            }
            aria-pressed={active}
            disabled={disabled}
            onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                if (!active) setPop(true);
                onClick();
            }}
            className={`relative z-10 inline-flex size-10
                shrink-0 items-center justify-center rounded-full
                bg-paper/85 shadow-[0_2px_12px_rgb(20_35_58/0.14)]
                ring-1 ring-ink/10 backdrop-blur-md
                transition duration-200 hover:bg-paper
                motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-90
                disabled:cursor-not-allowed disabled:opacity-50
                disabled:hover:translate-y-0
                ${active ? "text-buoy" : "text-ink/70 hover:text-buoy"}`}
        >
            <Star
                size={18}
                strokeWidth={1.6}
                fill={active ? "currentColor" : "none"}
                onAnimationEnd={() => setPop(false)}
                className={`transition-colors duration-200 ${
                    pop ? "motion-safe:animate-[fav-pop_0.4s_ease-out]" : ""
                }`}
            />
        </button>
    );
}
