import { Menu, Waves } from "lucide-react";

function Header({ user, onLogout }) {
    const pill = "rounded-full border border-white/24 bg-transparent px-4.5 py-3 text-white";

    return (
        <header className="absolute top-3 left-1/2 z-20 flex w-[calc(100%-20px)] -translate-x-1/2 items-center justify-between rounded-3xl border border-white/14 bg-[rgba(8,24,36,0.22)] px-4 py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-[16px] sm:top-5.5 sm:w-[min(1280px,calc(100%-40px))] sm:px-5.5 sm:py-4">
            <div className="flex items-center gap-3.5 text-white">
                <div className="flex items-center justify-center">
                    <Waves size={24} />
                </div>
                <div className="flex flex-col gap-0.5">
                    <strong className="text-2xl leading-none font-extrabold tracking-[-0.04em] md:text-[2rem]">바라던 바다.</strong>
                    <span className="hidden text-[0.82rem] tracking-[0.18em] opacity-80 sm:block">POHANG OCEAN</span>
                </div>
            </div>

            <nav className="hidden items-center gap-7 text-white md:flex">
                <a className="opacity-92" href="#beaches">해변 탐색</a>
                <a className="opacity-92" href="#beaches">기록 검색</a>
                {user ? (
                    <button className={pill} onClick={onLogout} title="로그아웃">
                        {user.nickname} · 로그아웃
                    </button>
                ) : (
                    <a className={pill} href="#login">로그인 ↗</a>
                )}
            </nav>

            <button className="text-white md:hidden" aria-label="menu">
                <Menu size={22} />
            </button>
        </header>
    );
}

export default Header;
