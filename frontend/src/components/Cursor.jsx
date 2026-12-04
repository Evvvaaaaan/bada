import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/smoothScroll";

// 마우스를 살짝 늦게 따라오는 십자선 + 점. data-cursor="문구"가 있는 요소 위에서는 라벨을 띄운다
// 마우스(정밀 포인터) 환경에서만 보이고, 기본 커서는 그대로 둔다
export default function Cursor() {
    const root = useRef(null);
    const [enabled] = useState(() =>
        typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion());
    const [label, setLabel] = useState("");

    useEffect(() => {
        if (!enabled) return;
        const el = root.current;
        const target = { x: -100, y: -100 };
        const pos = { x: -100, y: -100 };
        let frame, hoverEl = null, shown = "";

        const move = e => {
            target.x = e.clientX;
            target.y = e.clientY;
            hoverEl = e.target.closest?.("[data-cursor]") ?? null;
        };
        const leave = () => { target.x = target.y = -100; hoverEl = null; };
        const loop = () => {
            const dx = target.x - pos.x, dy = target.y - pos.y;
            pos.x += dx * 0.18;
            pos.y += dy * 0.18;
            // 빨리 움직일수록 십자선이 길어진다
            const speed = Math.min(Math.hypot(dx, dy) / 40, 1);
            el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
            el.style.setProperty("--speed", speed.toFixed(3));
            // 카드가 펼쳐지면 같은 요소의 문구도 바뀌므로 매 프레임 속성을 다시 읽는다
            const text = hoverEl?.getAttribute("data-cursor") ?? "";
            if (text !== shown) { shown = text; setLabel(text); }
            frame = requestAnimationFrame(loop);
        };

        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        frame = requestAnimationFrame(loop);
        return () => {
            window.removeEventListener("pointermove", move);
            document.documentElement.removeEventListener("pointerleave", leave);
            cancelAnimationFrame(frame);
        };
    }, [enabled]);

    if (!enabled) return null;

    return (
        <div ref={root} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[70] mix-blend-difference">
            <span className="absolute top-0 left-0 h-px w-[calc(14px+var(--speed,0)*60px)] -translate-x-1/2 bg-white opacity-[calc(.35+var(--speed,0)*.65)]" />
            <span className="absolute top-0 left-0 h-[calc(14px+var(--speed,0)*60px)] w-px -translate-y-1/2 bg-white opacity-[calc(.35+var(--speed,0)*.65)]" />
            <span className={`absolute top-0 left-0 size-1.5 -translate-1/2 rounded-full bg-white transition-transform duration-300 ${label ? "scale-[2.2]" : ""}`} />
            <span className={`absolute top-0 left-4 -translate-y-1/2 whitespace-nowrap font-display text-[11px] tracking-[0.2em] text-white uppercase transition duration-300 ${label ? "opacity-100" : "translate-x-[-6px] opacity-0"}`}>
                {label}
            </span>
        </div>
    );
}
