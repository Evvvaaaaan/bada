import { Heart } from "lucide-react";

export default function FavoriteButton({
                                           active = false,
                                           onClick,
                                           disabled = false
                                       }) {
    return (
        <button
            type="button"
            className={`favorite-button ${active ? "active" : ""}`}
            aria-label={active ? "즐겨찾기 해제" : "즐겨찾기 등록"}
            aria-pressed={active}
            disabled={disabled}
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClick();
            }}
        >
            <Heart
                size={21}
                fill={active ? "currentColor" : "none"}
            />
        </button>
    );
}