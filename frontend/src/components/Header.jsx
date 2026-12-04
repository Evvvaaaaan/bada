import { useState } from "react";
import { Menu, Waves, Heart } from "lucide-react";

function Header({ favoriteCount = 0 }) {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="floating-header">
            <a href="#home" className="brand">
                <div className="brand-icon">
                    <Waves size={24} />
                </div>

                <div className="brand-text">
                    <strong>바라던 바다.</strong>
                    <span>POHANG OCEAN</span>
                </div>
            </a>

            <nav className="floating-nav">
                <a href="#beaches">해변 탐색</a>
                <a href="#beaches">기록 검색</a>

                <a href="#favorites" className="favorite-nav">
                    <Heart size={19} />
                    즐겨찾기
                    <span>{favoriteCount}</span>
                </a>

                <button className="admin-button">
                    관리자 ↗
                </button>
            </nav>

            <button
                className="mobile-menu-button"
                aria-label="메뉴"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
            >
                <Menu size={22} />
            </button>

            {menuOpen && (
                <nav className="mobile-favorite-menu">
                    <a
                        href="#beaches"
                        onClick={() => setMenuOpen(false)}
                    >
                        해변 탐색
                    </a>

                    <a
                        href="#favorites"
                        onClick={() => setMenuOpen(false)}
                    >
                        <Heart size={18} />
                        즐겨찾기 ({favoriteCount})
                    </a>
                </nav>
            )}
        </header>
    );
}

export default Header;