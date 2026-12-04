import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/smoothScroll";

// 문단이 화면을 지나가는 동안 단어가 앞에서부터 차례로 진해진다
// parts: [{ text, className }] — 문장마다 최종 색을 다르게 줄 수 있다
export default function ScrubText({ parts, className = "" }) {
    const ref = useRef(null);
    const words = parts.flatMap(part => part.text.split(/\s+/).filter(Boolean).map(w => ({ w, className: part.className })));

    useEffect(() => {
        const el = ref.current;
        if (prefersReducedMotion()) {
            el.style.setProperty("--p", 1);
            return;
        }
        let frame;
        const update = () => {
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            // 문단 윗부분이 화면 85% 지점에 오면 시작, 문단 아래가 화면 45% 지점에 오면 끝
            const p = (vh * 0.85 - r.top) / (r.height + vh * 0.4);
            el.style.setProperty("--p", Math.min(Math.max(p, 0), 1).toFixed(3));
        };
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <p ref={ref} className={className} style={{ "--n": words.length }} aria-label={parts.map(p => p.text).join(" ")}>
            {words.map(({ w, className: c }, i) => (
                <span key={i} aria-hidden="true" style={{ "--i": i }} className={`scrub-word ${c ?? ""}`}>{w} </span>
            ))}
        </p>
    );
}
