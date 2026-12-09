import { Star } from "lucide-react";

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
                    ? "border-amber-400 bg-amber-50 text-amber-500"
                    : "border-hair bg-paper text-ink hover:text-amber-500"
            }`}
        >
            <Star
                size={19}
                fill={active ? "currentColor" : "none"}
            />
        </button>
    );
}