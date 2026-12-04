// 이탤릭 영문 문구 뒤에 펜으로 그은 듯한 곡선 장식
export default function Swash({ children, className = "" }) {
    return (
        <span className={`relative inline-block px-2 font-script text-xl italic ${className}`}>
            <svg aria-hidden="true" className="absolute -inset-x-8 top-1/2 h-9 w-[calc(100%+64px)] -translate-y-1/2 opacity-45"
                 viewBox="0 0 200 30" preserveAspectRatio="none" fill="none">
                <path d="M2 21 C 45 3, 120 2, 198 11 M14 27 C 70 15, 140 17, 188 23" stroke="currentColor" strokeWidth="0.7" />
            </svg>
            <span className="relative">{children}</span>
        </span>
    );
}
