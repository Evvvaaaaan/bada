import { useState } from "react";
import { ArrowLeft, Waves } from "lucide-react";
import { api } from "../api/client";
import "../Login.css";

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
        <main className="login-page">
            <a className="login-back" href="#home"><ArrowLeft size={18} /> 홈으로</a>
            <section className="login-card">
                <p className="login-brand"><Waves size={22} /> 바라던 바다.</p>
                <h1>로그인</h1>

                <div className="login-social">
                    <a className="login-google" href={api.oauthUrl("google")}>Google로 계속하기</a>
                    <a className="login-kakao" href={api.oauthUrl("kakao")}>카카오로 계속하기</a>
                </div>

                <div className="login-divider"><span>관리자</span></div>

                <form className="login-form" onSubmit={submit}>
                    <label>아이디
                        <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required />
                    </label>
                    <label>비밀번호
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                    </label>
                    {error && <p className="login-error" role="alert">{error}</p>}
                    <button type="submit" disabled={submitting}>{submitting ? "로그인 중…" : "관리자 로그인"}</button>
                </form>
            </section>
        </main>
    );
}
