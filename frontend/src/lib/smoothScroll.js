import Lenis from "lenis";
import "lenis/dist/lenis.css";

// 관성 스크롤(Lenis)을 하나만 만들어 앱 전체에서 같이 쓴다
let lenis = null;

export const prefersReducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startSmoothScroll() {
    if (lenis || prefersReducedMotion()) return () => {};
    lenis = new Lenis({ lerp: 0.1 });
    let frame;
    const loop = time => {
        lenis.raf(time);
        frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
        cancelAnimationFrame(frame);
        lenis.destroy();
        lenis = null;
    };
}

// 해시 이동(#beaches 등) 때 관성 스크롤로 부드럽게 이동. 상세·로그인 화면 진입은 즉시 맨 위로
export function scrollToElement(el, immediate = false) {
    if (!el) return;
    if (lenis) {
        lenis.resize(); // 상세 화면에서 돌아오면 페이지 길이가 바뀌어 있으므로 다시 잰다
        lenis.scrollTo(el, { immediate, duration: 1.4 });
    }
    else el.scrollIntoView({ behavior: immediate ? "instant" : "smooth" });
}

export function scrollToTop() {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
}

// 패널이 열려 있는 동안 뒤 페이지가 스크롤되지 않게 멈춘다
export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();
