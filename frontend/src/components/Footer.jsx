const links = [["#beaches", "해변"], ["#now", "지금의 바다"], ["#tide", "관측 기록"], ["#stations", "관측 지점"]];
const label = "font-display text-[11px] tracking-[0.25em] text-white/45 uppercase";

export default function Footer() {
    return (
        <footer data-nav-theme="dark" className="bg-abyss px-4 pt-20 pb-8 text-sm text-white/75 sm:px-6">
            <div className="mx-auto max-w-[1400px]">
                <p aria-hidden="true" className="font-display text-[26vw] leading-[0.8] font-medium tracking-[-0.015em] text-white/90 uppercase md:text-[15vw]">
                    Bada.
                </p>

                <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-3">
                    <div>
                        <h2 className={label}>Data</h2>
                        <p className="mt-3 leading-relaxed">
                            국립해양조사원 조위관측소 최신 관측데이터 (공공데이터포털 15155508).
                            실제로 잰 값이며 예보가 아닙니다.
                        </p>
                    </div>
                    <div>
                        <h2 className={label}>Explore</h2>
                        <ul className="mt-3 grid gap-2">
                            {links.map(([href, text]) => <li key={href}><a className="hover:text-white" href={href}>{text}</a></li>)}
                        </ul>
                    </div>
                    <div>
                        <h2 className={label}>Project</h2>
                        <p className="mt-3 leading-relaxed">바라던 바다 · 2026-2 웹서비스 팀 프로젝트</p>
                    </div>
                </div>

                <p className="mt-14 text-xs text-white/35">© 2026 바라던 바다.</p>
            </div>
        </footer>
    );
}
