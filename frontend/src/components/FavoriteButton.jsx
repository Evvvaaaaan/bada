import { Heart } from "lucide-react";

export default function FavoriteButton({
                                           active = false,
                                           onClick,
                                           disabled = false
                                       }) {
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
                onClick();
            }}
            className={`relative z-10 inline-flex size-10
                shrink-0 items-center justify-center
                rounded-full border transition-colors
                disabled:cursor-not-allowed disabled:opacity-50
                ${
                active
                    ? "border-buoy bg-buoy text-white"
                    : "border-hair bg-paper text-ink hover:text-buoy"
            }`}
        >
            <Heart
                size={19}
                fill={active ? "currentColor" : "none"}
            />
        </button>
    );
}