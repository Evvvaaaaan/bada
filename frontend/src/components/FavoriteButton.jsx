import { useState } from "react";
import { Star } from "lucide-react";

// 즐겨찾기 버튼: 배경 원 없이 별만 보여준다. 저장하면 부표색으로 채운다.
// onPhoto: 사진 위에 놓일 때 그림자를 넣고 빈 별을 흰색으로 그린다
export default function FavoriteButton({
                                           active = false,
                                           onClick,
                                           disabled = false,
                                           onPhoto = false
                                       }) {
    // 새로 저장할 때만 별이 한 번 튀어 오르게 한다
    const [pop, setPop] = useState(false);

    const idle = onPhoto ? "text-white" : "text-ink/70";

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
            className={`group relative z-10 inline-flex size-10
                shrink-0 items-center justify-center rounded-full
                transition duration-200 hover:text-buoy
                motion-safe:active:scale-90
                disabled:cursor-not-allowed disabled:opacity-50
                ${active ? "text-buoy" : idle}`}
        >
            <Star
                size={24}
                strokeWidth={1.6}
                fill={active ? "currentColor" : "none"}
                onAnimationEnd={() => setPop(false)}
                className={`transition duration-200
                    motion-safe:group-hover:scale-110
                    ${onPhoto ? "drop-shadow-[0_1px_3px_rgb(0_0_0/0.45)]" : ""}
                    ${pop ? "motion-safe:animate-[fav-pop_0.4s_ease-out]" : ""}`}
            />
        </button>
    );
}
