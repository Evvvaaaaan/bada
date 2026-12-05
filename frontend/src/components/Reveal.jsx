import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/smoothScroll";

// 화면에 들어오면 아래에서 살짝 떠오르며 나타난다. delay(ms)로 순서를 줄 수 있다
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(() => prefersReducedMotion() || typeof IntersectionObserver === "undefined");

    useEffect(() => {
        if (shown) return;
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setShown(true);
                io.disconnect();
            }
        }, { rootMargin: "0px 0px -12% 0px" });
        io.observe(ref.current);
        return () => io.disconnect();
    }, [shown]);

    return (
        <Tag ref={ref} style={{ transitionDelay: `${delay}ms` }} {...rest}
             className={`transition duration-1000 ease-[cubic-bezier(.2,.7,.2,1)] ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}>
            {children}
        </Tag>
    );
}
