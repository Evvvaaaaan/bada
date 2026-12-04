import { useState } from "react";
import { ArrowLeft, Waves } from "lucide-react";
import { api } from "../api/client";

const field = "grid gap-1.5 text-sm font-semibold text-navy";
const input = "rounded-lg border border-edge px-3 py-2.75 text-[15px] focus:outline-2 focus:outline-offset-1 focus:outline-sea";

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
        <main className="relative grid min-h-screen place-items-center bg-surface px-4 py-6">
            <a className="absolute top-6 left-6 inline-flex items-center gap-1.5 font-semibold text-navy" href="#home"><ArrowLeft size={18} /> 홈으로</a>
            <section className="w-full max-w-[380px] rounded-2xl border border-line bg-white px-7 py-8 shadow-[0_12px_32px_rgba(18,50,74,0.08)]">
                <p className="mb-2 flex items-center gap-2 font-extrabold text-sea"><Waves size={22} /> 바라던 바다.</p>
                <h1 className="mb-6 text-[28px] font-bold text-navy">로그인</h1>

                <div className="grid gap-2.5">
                    <a className="block rounded-[10px] border border-edge bg-white p-3 text-center font-bold text-[#1f2933]" href={api.oauthUrl("google")}>Google로 계속하기</a>
                    <a className="block rounded-[10px] bg-[#fee500] p-3 text-center font-bold text-[#191600]" href={api.oauthUrl("kakao")}>카카오로 계속하기</a>
                </div>

                <div className="mt-6 mb-4 flex items-center gap-3 text-[13px] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"><span>관리자</span></div>

                <form className="grid gap-3.5" onSubmit={submit}>
                    <label className={field}>아이디
                        <input className={input} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required />
                    </label>
                    <label className={field}>비밀번호
                        <input className={input} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                    </label>
                    {error && <p className="text-sm text-[#c0392b]" role="alert">{error}</p>}
                    <button className="rounded-[10px] bg-navy p-3 text-[15px] font-bold text-white disabled:opacity-60" type="submit" disabled={submitting}>{submitting ? "로그인 중…" : "관리자 로그인"}</button>
                </form>
            </section>
        </main>
    );
}
