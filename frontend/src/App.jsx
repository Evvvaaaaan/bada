import CommunityPreview from "./components/community/CommunityPreview";
import Community from "./pages/Community";
import Favorites from "./pages/Favorites";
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
    // 즐겨찾기 상태 관리
    const [favorites, setFavorites] = useState([]);
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const [favoriteBusy, setFavoriteBusy] = useState(false);
    const [favoriteError, setFavoriteError] = useState("");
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


    const resetFavorites = useCallback((nextLoading = false) => {
        setFavorites([]);
        setFavoriteError("");
        setFavoriteBusy(false);
        setFavoriteLoading(nextLoading);
    }, []);

    const loadUser = useCallback(() => {
        if (!tokenStore.get()) return;

        api.me()
            .then(member => {
                resetFavorites(true);
                setUser(member);
            })
            .catch(() => {
                resetFavorites();
                setUser(null);
            })
            .finally(() => setChecking(false));
    }, [resetFavorites]);

    useEffect(loadUser, [loadUser]);

    // 로그인 사용자가 변경되면 즐겨찾기 목록을 다시 조회
    // 로그인 사용자가 변경되면 즐겨찾기 목록을 다시 조회
    useEffect(() => {
        if (!user) return;

        let alive = true;

        api.favorites()
            .then(data => {
                if (alive) {
                    setFavorites(data);
                }
            })
            .catch(e => {
                if (alive) {
                    setFavoriteError(e.message);

                    if (e.status === 401 && !tokenStore.get()) {
                        setUser(null);
                        resetFavorites();
                        window.location.hash = "login";
                    }
                }
            })
            .finally(() => {
                if (alive) {
                    setFavoriteLoading(false);
                }
            });

        return () => {
            alive = false;
        };
    }, [user, resetFavorites]);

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

        resetFavorites(true);
        setUser(tokenResponse.member);

        window.location.hash = "home";
    };

    const handleLogout = () => {
        tokenStore.clear();

        resetFavorites();
        setUser(null);

        if (window.location.hash === "#favorites") {
            window.location.hash = "home";
        }
    };

    // 즐겨찾기 등록 및 삭제
    const toggleFavorite = async (beachId) => {
        if (!user) {
            window.location.hash = "login";
            return;
        }

        if (favoriteBusy || favoriteLoading || checking) {
            return;
        }

        const requestToken = tokenStore.get();

        setFavoriteBusy(true);
        setFavoriteError("");

        try {
            const existing = favorites.find(
                f => f.beachId === beachId
            );

            if (existing) {
                await api.removeFavorite(existing.id);

                if (tokenStore.get() !== requestToken) return;

                setFavorites(prev =>
                    prev.filter(f => f.id !== existing.id)
                );
            } else {
                const created = await api.addFavorite(beachId);

                if (tokenStore.get() !== requestToken) return;

                setFavorites(prev => [created, ...prev]);
            }
        } catch (e) {
            if (e.status === 401 && !tokenStore.get()) {
                setUser(null);
                setFavorites([]);
                window.location.hash = "login";
            } else if (tokenStore.get() === requestToken) {
                setFavoriteError(
                    e.status === 409
                        ? "이미 등록된 즐겨찾기입니다."
                        : e.message
                );
            }
        } finally {
            if (tokenStore.get() === requestToken) {
                setFavoriteBusy(false);
            }
        }
    };

    const favoriteIds = favorites.map(f => f.beachId);

    const favoriteDisabled =
        favoriteBusy || favoriteLoading || checking;

    const isDetail = route.startsWith("beach/");
    const isLogin = route.startsWith("login");
    const isAdmin = route.startsWith("admin");
    const isFavorites = route === "favorites";
    const isCommunity = route === "community";

    const beach = beaches.find(
        (b) => String(b.id) === route.slice(6)
    );

    useEffect(() => {
        if (
            isDetail ||
            isLogin ||
            isAdmin ||
            isFavorites ||
            isCommunity
        ) {
            scrollToTop();
        } else {
            scrollToElement(document.getElementById(route));
        }
    }, [route, isDetail, isLogin, isAdmin, isFavorites, isCommunity]);

    // 영일대(없으면 관측값이 있는 첫 해변)를 메인 화면의 기준 해변으로 쓴다
    const featured = beaches.find(b => b.latest && b.name.includes("영일대")) || beaches.find(b => b.latest);

    if (isCommunity) {
        return (
            <div className="min-h-screen bg-paper">
                <Cursor />

                <Header
                    user={user}
                    onLogout={handleLogout}
                    favoriteCount={favorites.length}
                />

                <Community
                    user={user}
                    beaches={beaches}
                />

                <Footer />
            </div>
        );
    }

    if (isFavorites) {
        if (checking) {
            return (
                <p className="p-10 text-muted">
                    로그인 정보를 확인하는 중입니다.
                </p>
            );
        }

        if (!user) {
            return (
                <main className="min-h-screen bg-paper p-10 text-ink">
                    <h1 className="font-serif text-3xl font-light">
                        로그인이 필요합니다.
                    </h1>

                    <a
                        href="#login"
                        className="mt-6 inline-block bg-buoy px-6 py-3 text-white"
                    >
                        로그인하기
                    </a>
                </main>
            );
        }

        return (
            <Favorites
                favorites={favorites}
                onToggle={toggleFavorite}
                loading={favoriteLoading}
                busy={favoriteDisabled}
                error={favoriteError}
            />
        );
    }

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
            <Cursor />

            {/* 즐겨찾기 API 오류 메시지 */}
            {favoriteError && (
                <p
                    role="alert"
                    className="fixed bottom-20 left-4 z-50 max-w-xs border border-hair bg-paper p-4 text-sm text-ink shadow-lg"
                >
                    {favoriteError}
                </p>
            )}

            <div hidden={isDetail}>
                <Header
                    user={user}
                    onLogout={handleLogout}
                    favoriteCount={favorites.length}
                />

                {!isDetail && (
                    <LiveTab
                        latest={featured?.latest}
                        open={guideOpen}
                        onOpen={() => setGuideOpen(true)}
                    />
                )}

                <Flyout
                    open={guideOpen && !isDetail}
                    onClose={closeGuide}
                    latest={featured?.latest}
                />

                <main>
                    <Hero
                        featured={featured}
                        beachCount={beaches.length}
                    />

                    <Intro
                        featured={featured}
                        beachCount={beaches.length}
                    />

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
                        favoriteIds={favoriteIds}
                        onToggleFavorite={toggleFavorite}
                        favoriteBusy={favoriteDisabled}
                    />

                    <TideSection featured={featured} />

                    <StationsSection beaches={beaches} />

                    {!isDetail && <CommunityPreview />}
                </main>

                <Footer />
            </div>

            {isDetail && (
                beach ? (
                    <BeachDetail
                        key={beach.id}
                        beach={beach}
                        beaches={beaches}
                        isFavorite={favoriteIds.includes(beach.id)}
                        onToggleFavorite={toggleFavorite}
                        favoriteBusy={favoriteDisabled}
                    />
                ) : (
                    <main className="p-10">
                        <h1 className="my-[0.67em] text-[2em] font-bold">
                            {loading
                                ? "해변 정보를 불러오는 중입니다."
                                : "해변을 찾을 수 없습니다."}
                        </h1>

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