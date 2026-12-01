import { Menu, Waves } from "lucide-react";

function Header({ user, onLogout }) {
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
                {user ? (
                    <button className="admin-button" onClick={onLogout} title="로그아웃">
                        {user.nickname} · 로그아웃
                    </button>
                ) : (
                    <a className="admin-button" href="#login">로그인 ↗</a>
                )}
            </nav>

            <button className="mobile-menu-button" aria-label="menu">
                <Menu size={22} />
            </button>
        </header>
    );
}

export default Header;