import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { api } from "../api/client";

const field = "grid gap-1.5 text-[13px] font-medium text-muted";
const input = "border-0 border-b border-ink/25 bg-transparent px-0 py-2.5 text-[15px] text-ink outline-none transition focus:border-ink";
const social = "block py-3 text-center text-sm font-semibold transition hover:brightness-95";

// 관리자 로그인(아이디·비밀번호)과 Google·Kakao 소셜 로그인
export default function Login({ onLogin, oauthError }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(oauthError ? "소셜 로그인에 실패했습니다. 다시 시도해 주세요." : "");
    const [submitting, setSubmitting] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            onLogin(await api.login(username, password));
        } catch (e) {
            setError(e.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="relative grid min-h-svh place-items-center overflow-hidden bg-abyss px-4 py-24">
            <img src="/images/ocean-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />
            <div className="absolute inset-0 bg-abyss/35" />
            <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-[0.1em] text-center font-display text-[32vw] leading-none font-medium text-white/12 uppercase">
                Bada
            </p>
            <a className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-[3px] bg-white/14 px-3.5 py-2 text-[13px] text-white backdrop-blur-md transition hover:bg-white/28 sm:top-5 sm:left-6" href="#home">
                <ArrowLeft size={15} /> 홈으로
            </a>

            <section className="relative w-full max-w-[400px] bg-paper px-8 py-10 shadow-2xl sm:px-10">
                <p className="font-script text-lg italic text-muted">Welcome back</p>
                <h1 className="mt-1 font-serif text-[34px] font-light">로그인</h1>

                <div className="mt-8 grid gap-2.5">
                    <a className={`${social} border border-ink/20 bg-white text-ink`} href={api.oauthUrl("google")}>Google로 계속하기</a>
                    <a className={`${social} bg-[#fee500] text-[#191600]`} href={api.oauthUrl("kakao")}>카카오로 계속하기</a>
                </div>

                <div className="mt-8 mb-4 flex items-center gap-3 font-display text-[11px] tracking-[0.25em] text-muted uppercase before:h-px before:flex-1 before:bg-hair after:h-px after:flex-1 after:bg-hair">
                    <span>Admin · 관리자</span>
                </div>

                <form className="grid gap-5" onSubmit={submit}>
                    <label className={field}>아이디
                        <input className={input} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required />
                    </label>
                    <label className={field}>비밀번호
                        <input className={input} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                    </label>
                    {error && <p className="text-sm text-[#c0392b]" role="alert">{error}</p>}
                    <button className="mt-2 bg-ink py-3.5 text-[15px] font-semibold text-white transition hover:bg-sea disabled:opacity-60" type="submit" disabled={submitting}>
                        {submitting ? "로그인 중…" : "관리자 로그인"}
                    </button>
                </form>
            </section>
        </main>
    );
}
