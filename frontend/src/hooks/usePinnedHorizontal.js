import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../lib/smoothScroll";

// 섹션이 화면에 고정된 동안 세로 스크롤만큼 트랙을 가로로 민다 (넓은 화면에서만)
// itemCount가 바뀌면(데이터 로드) 길이를 다시 잰다. 반환값: pinned(고정 모드인지), progress(0~1)
export default function usePinnedHorizontal(sectionRef, trackRef, itemCount) {
    const [pinned, setPinned] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const media = window.matchMedia("(min-width: 820px)");
        const decide = () => setPinned(media.matches && !prefersReducedMotion());
        decide();
        media.addEventListener("change", decide);
        return () => media.removeEventListener("change", decide);
    }, []);

    useEffect(() => {
        const section = sectionRef.current, track = trackRef.current;
        if (!section || !track || !pinned) return;
        let distance = 0, frame;
        const update = () => {
            const top = section.getBoundingClientRect().top;
            const p = distance ? Math.min(Math.max(-top / distance, 0), 1) : 0;
            track.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
            setProgress(p);
        };
        const measure = () => {
            distance = Math.max(track.scrollWidth - window.innerWidth, 0);
            section.style.height = `${window.innerHeight + distance}px`;
            update();
        };
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        measure();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", measure);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", measure);
            section.style.height = "";
            track.style.transform = "";
        };
    }, [pinned, sectionRef, trackRef, itemCount]);

    return { pinned, progress };
}
