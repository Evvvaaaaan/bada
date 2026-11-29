import { Waves, ArrowUpRight } from "lucide-react";

function Header() {
    return (
        <header className="header">
            <a href="#home" className="brand">
                <Waves size={30} strokeWidth={1.5} />
                <div>
                    <strong>바라던 바다.</strong>
                    <span>POHANG OCEAN</span>
                </div>
            </a>

            <nav className="navigation">
                <a href="#beaches">해변 탐색</a>

                <button disabled>기록 검색</button>

                <button className="admin-button" disabled>
                    관리자
                    <ArrowUpRight size={16} />
                </button>
            </nav>
        </header>
    );
}

export default Header;