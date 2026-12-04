import { useState } from "react";
import { Menu, Waves, X } from "lucide-react";

const box = "rounded-[3px] bg-white/14 px-3.5 py-2 text-[13px] text-white backdrop-blur-md transition hover:bg-white/28";
const links = [["#beaches", "해변"], ["#now", "지금의 바다"], ["#tide", "관측 기록"], ["#stations", "관측 지점"]];

function Header({ user, onLogout }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const account = user
        ? <button className={box} onClick={() => { close(); onLogout(); }}>{user.nickname} · 로그아웃</button>
        : <a className={box} href="#login" onClick={close}>로그인</a>;

    return (
        <header className="absolute inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5">
            <div className="relative flex items-center justify-between">
                <nav className="hidden gap-1.5 md:flex" aria-label="주요 메뉴">
                    {links.map(([href, label]) => <a key={href} className={box} href={href}>{label}</a>)}
                </nav>

                <a href="#home" className="flex items-center gap-2 text-white md:absolute md:left-1/2 md:-translate-x-1/2 md:flex-col md:gap-1">
                    <Waves size={22} strokeWidth={1.5} />
                    <span className="text-[15px] font-semibold tracking-[0.08em]">바라던 바다.</span>
                </a>

                <div className="hidden md:flex">{account}</div>

                <button className={`${box} md:hidden`} aria-label="메뉴" aria-expanded={open} aria-controls="mobile-menu"
                        onClick={() => setOpen(o => !o)}>
                    {open ? <X size={18} /> : <Menu size={18} />}
                </button>
            </div>

            {open && (
                <nav id="mobile-menu" aria-label="모바일 메뉴"
                     className="mt-3 grid gap-1.5 rounded-[3px] bg-abyss/55 p-2 backdrop-blur-xl md:hidden">
                    {links.map(([href, label]) => <a key={href} className={box} href={href} onClick={close}>{label}</a>)}
                    {account}
                </nav>
            )}
        </header>
    );
}

export default Header;
