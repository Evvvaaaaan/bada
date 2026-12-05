import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import NowSection from "./components/NowSection";
import TideSection from "./components/TideSection";
import StationsSection from "./components/StationsSection";
import Footer from "./components/Footer";
import LiveTab from "./components/LiveTab";
import Cursor from "./components/Cursor";
import Flyout from "./components/Flyout";
import { scrollToElement, scrollToTop, startSmoothScroll } from "./lib/smoothScroll";
import BeachList from "./pages/BeachList";
import BeachDetail from "./pages/BeachDetail";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import { api, tokenStore } from "./api/client";

const readHash = () => window.location.hash.slice(1) || "home";

function App() {
    const [route, setRoute] = useState(readHash);
    const [region, setRegion] = useState("ALL");
    const [keyword, setKeyword] = useState("");
    const [beaches, setBeaches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(() => !!tokenStore.get()); // 저장된 토큰으로 내 정보를 확인하는 중
    const [guideOpen, setGuideOpen] = useState(false);
    const closeGuide = useCallback(() => setGuideOpen(false), []);

    useEffect(() => startSmoothScroll(), []);

    useEffect(() => {
        const handle = () => setRoute(readHash());

        window.addEventListener("hashchange", handle);

        return () => {
            window.removeEventListener("hashchange", handle);
        };
    }, []);

    // 상태는 응답이 온 뒤(비동기)에만 바꾼다
    const fetchBeaches = useCallback(() => api.beaches()
        .then(data => { setBeaches(data); setError(null); })
        .catch(e => setError(e.message))
        .finally(() => setLoading(false)), []);

    useEffect(() => { fetchBeaches(); }, [fetchBeaches]);

    const retryBeaches = () => {
        setLoading(true);
        fetchBeaches();
    };

    const loadUser = useCallback(() => {
        if (!tokenStore.get()) return;
        api.me().then(setUser).catch(() => setUser(null)).finally(() => setChecking(false));
    }, []);

    useEffect(loadUser, [loadUser]);

    // 소셜 로그인 후 백엔드가 #oauth?token=... 으로 돌려보낸다
    useEffect(() => {
        if (!route.startsWith("oauth")) return;
        const token = new URLSearchParams(route.split("?")[1] || "").get("token");
        if (token) tokenStore.set(token);
        loadUser();
        window.location.replace("#home");
    }, [route, loadUser]);

    const handleLogin = (tokenResponse) => {
        tokenStore.set(tokenResponse.accessToken);
        setUser(tokenResponse.member);
        window.location.hash = "home";
    };

    const handleLogout = () => {
        tokenStore.clear();
        setUser(null);
    };

    const isDetail = route.startsWith("beach/");
    const isLogin = route.startsWith("login");
    const isAdmin = route.startsWith("admin");

    const beach = beaches.find(
        (b) => String(b.id) === route.slice(6)
    );

    useEffect(() => {
        if (isDetail || isLogin || isAdmin) {
            scrollToTop();
        } else {
            scrollToElement(document.getElementById(route));
        }
    }, [route, isDetail, isLogin, isAdmin]);

    // 영일대(없으면 관측값이 있는 첫 해변)를 메인 화면의 기준 해변으로 쓴다
    const featured = beaches.find(b => b.latest && b.name.includes("영일대")) || beaches.find(b => b.latest);

    if (isAdmin) {
        return <Admin user={user} checking={checking} />;
    }

    if (isLogin) {
        return (
            <div className="min-h-screen">
                <Login
                    onLogin={handleLogin}
                    oauthError={route.includes("error=oauth")}
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <div aria-hidden="true" className="bg-grid pointer-events-none fixed inset-0 z-[25]" />
            <Cursor />
            <div hidden={isDetail}>
                <Header user={user} onLogout={handleLogout} />
                {!isDetail && <LiveTab latest={featured?.latest} open={guideOpen} onOpen={() => setGuideOpen(true)} />}
                <Flyout open={guideOpen && !isDetail} onClose={closeGuide} latest={featured?.latest} />

                <main>
                    <Hero featured={featured} beachCount={beaches.length} />
                    <Intro featured={featured} beachCount={beaches.length} />
                    <NowSection featured={featured} />

                    <BeachList
                        beaches={beaches}
                        loading={loading}
                        error={error}
                        onRetry={retryBeaches}
                        region={region}
                        setRegion={setRegion}
                        keyword={keyword}
                        setKeyword={setKeyword}
                    />
                    <TideSection featured={featured} />
                    <StationsSection beaches={beaches} />
                </main>
                <Footer />
            </div>

            {isDetail && (
                beach ? (
                    <BeachDetail
                        key={beach.id}
                        beach={beach}
                        beaches={beaches}
                    />
                ) : (
                    <main className="p-10">
                        <h1 className="my-[0.67em] text-[2em] font-bold">{loading ? "해변 정보를 불러오는 중입니다." : "해변을 찾을 수 없습니다."}</h1>
                        <a href="#beaches">
                            해변 목록으로 돌아가기
                        </a>
                    </main>
                )
            )}
        </div>
    );
}

export default App;
