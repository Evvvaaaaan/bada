import { useEffect, useState } from "react";
import { Menu, Waves, X, Star } from "lucide-react";

// 메뉴바는 화면 위에 고정되고, 바로 아래 섹션의 data-nav-theme(dark/light)에 따라 색이 바뀐다
const tone = {
    dark: "bg-white/14 text-white hover:bg-white/28",
    light: "bg-ink/[0.06] text-ink hover:bg-ink/12",
};
const box = theme => `rounded-[3px] px-3.5 py-2 text-[13px] backdrop-blur-md transition duration-500 ${tone[theme]}`;
const links = [["#beaches", "해변"], ["#now", "지금의 바다"], ["#tide", "관측 기록"], ["#stations", "관측 지점"], ["#community", "커뮤니티"]];

function Header({ user, onLogout, favoriteCount = 0 }) {
    const [open, setOpen] = useState(false);
    const [observedTheme, setTheme] = useState("dark");
    const close = () => setOpen(false);

    const [communityPage, setCommunityPage] = useState(
        window.location.hash === "#community"
    );
    const theme = communityPage ? "light" : observedTheme;
    useEffect(() => {
        const handleHashChange = () => {
            setCommunityPage(
                window.location.hash === "#community"
            );
        };

        window.addEventListener("hashchange", handleHashChange);

        return () => {
            window.removeEventListener(
                "hashchange", handleHashChange
            );
        };
    }, []);

    useEffect(() => {
        // 화면 맨 위의 얇은 띠(메뉴바 높이)에 걸친 섹션을 찾는다
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) setTheme(e.target.dataset.navTheme); });
        }, { rootMargin: "-24px 0px -94% 0px" });
        document.querySelectorAll("[data-nav-theme]").forEach(s => io.observe(s));
        return () => io.disconnect();
    }, []);

    const account = t => user
        ? <>
            <a
                className={`${box(t)} inline-flex items-center gap-2`}
                href="#favorites"
                onClick={close}
            >
                <Star size={16} />
                즐겨찾기 {favoriteCount}
            </a>

            {user.role === "ADMIN" && (
                <a
                    className={box(t)}
                    href="#admin"
                    onClick={close}
                >
                    회원 관리
                </a>
            )}

            <button
                className={box(t)}
                onClick={() => {
                    close();
                    onLogout();
                }}
            >
                {user.nickname} · 로그아웃
            </button>
        </>
        : <a
            className={box(t)}
            href="#login"
            onClick={close}
        >
            로그인
        </a>;

    return (
            <header className={`fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5 ${
                communityPage
                    ? "border-b border-hair bg-paper/95 pb-4 backdrop-blur-xl"
                    : ""
            }`}>
            <div className="relative flex items-center justify-between">
                <nav className="hidden gap-1.5 md:flex" aria-label="주요 메뉴">
                    {links.map(([href, label]) => <a key={href} className={box(theme)} href={href}>{label}</a>)}
                </nav>

                <a href="#home" className={`flex items-center gap-2 transition-colors duration-500 md:absolute md:left-1/2 md:-translate-x-1/2 md:flex-col md:gap-1 ${theme === "dark" ? "text-white" : "text-ink"}`}>
                    <Waves size={22} strokeWidth={1.5} />
                    <span className="text-[15px] font-semibold tracking-[0.08em]">바라던 바다.</span>
                </a>

                <div className="hidden gap-1.5 md:flex">{account(theme)}</div>

                <button className={`${box(theme)} md:hidden`} aria-label="메뉴" aria-expanded={open} aria-controls="mobile-menu"
                        onClick={() => setOpen(o => !o)}>
                    {open ? <X size={18} /> : <Menu size={18} />}
                </button>
            </div>

            {open && (
                <nav id="mobile-menu" aria-label="모바일 메뉴"
                     className="mt-3 grid gap-1.5 rounded-[3px] bg-abyss/70 p-2 backdrop-blur-xl md:hidden">
                    {links.map(([href, label]) => <a key={href} className={box("dark")} href={href} onClick={close}>{label}</a>)}
                    {account("dark")}
                </nav>
            )}
        </header>
    );
}

export default Header;
