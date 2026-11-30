import { Menu, Waves } from "lucide-react";

function Header() {
    return (
        <header className="floating-header">
            <div className="brand">
                <div className="brand-icon">
                    <Waves size={24} />
                </div>
                <div className="brand-text">
                    <strong>바라던 바다.</strong>
                    <span>POHANG OCEAN</span>
                </div>
            </div>

            <nav className="floating-nav">
                <a href="#beaches">해변 탐색</a>
                <a href="#beaches">기록 검색</a>
                <button className="admin-button">관리자 ↗</button>
            </nav>

            <button className="mobile-menu-button" aria-label="menu">
                <Menu size={22} />
            </button>
        </header>
    );
}

export default Header;