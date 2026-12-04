import { useEffect, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import BeachList from "./pages/BeachList";
import BeachDetail from "./pages/BeachDetail";
import Favorites from "./pages/Favorites";

import {
    getBeaches,
    getFavorites,
    addFavorite,
    deleteFavorite
} from "./api/favoriteApi";

import "./App.css";
import "./Favorites.css";

const readHash = () =>
    window.location.hash.slice(1) || "home";

function App() {
    const [route, setRoute] = useState(readHash);
    const [region, setRegion] = useState("ALL");
    const [keyword, setKeyword] = useState("");

    const [beaches, setBeaches] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [beachError, setBeachError] = useState("");
    const [favoriteReady, setFavoriteReady] = useState(false);

    // 해변 목록 불러오기
    useEffect(() => {
        getBeaches()
            .then(setBeaches)
            .catch(e => setBeachError(e.message));
    }, []);

    // 즐겨찾기 목록 불러오기
    useEffect(() => {
        getFavorites()
            .then(data => {
                setFavorites(data);
                setFavoriteReady(true);
            })
            .catch(e => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    // 즐겨찾기 등록 및 삭제
    const toggleFavorite = async (beachId) => {
        if (busy || loading || !favoriteReady) return;

        setBusy(true);
        setError("");

        try {
            const existing = favorites.find(
                f => f.beachId === beachId
            );

            if (existing) {
                await deleteFavorite(existing.id);

                setFavorites(prev =>
                    prev.filter(f => f.id !== existing.id)
                );
            } else {
                const created = await addFavorite(beachId);

                setFavorites(prev => [created, ...prev]);
            }
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

    useEffect(() => {
        const handle = () => setRoute(readHash());

        window.addEventListener("hashchange", handle);

        return () => {
            window.removeEventListener("hashchange", handle);
        };
    }, []);

    const isDetail = route.startsWith("beach/");
    const isFavorites = route === "favorites";

    const beach = beaches.find(
        b => String(b.id) === route.slice(6)
    );

    useEffect(() => {
        if (isDetail || isFavorites) {
            window.scrollTo({ top: 0, behavior: "instant" });
        } else {
            document.getElementById(route)?.scrollIntoView({
                behavior: "instant"
            });
        }
    }, [route, isDetail, isFavorites]);

    const handleExplore = () => {
        window.location.hash = "beaches";

        document.getElementById("beaches")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    const favoriteIds = favorites.map(f => f.beachId);
    const favoriteDisabled = busy || loading || !favoriteReady;

    return (
        <div className="app-shell">
            {(error || beachError) && !isFavorites && (
                <p className="favorite-alert" role="alert">
                    {beachError || error}
                </p>
            )}

            <div hidden={isDetail || isFavorites}>
                <Header favoriteCount={favorites.length} />

                <main>
                    <Hero
                        searchTerm={keyword}
                        setSearchTerm={setKeyword}
                        selectedRegion={region}
                        setSelectedRegion={setRegion}
                        onExplore={handleExplore}
                        beaches={beaches}
                    />

                    <BeachList
                        beaches={beaches}
                        region={region}
                        setRegion={setRegion}
                        keyword={keyword}
                        setKeyword={setKeyword}
                        favoriteIds={favoriteIds}
                        onToggleFavorite={toggleFavorite}
                        favoriteBusy={favoriteDisabled}
                    />
                </main>
            </div>

            {isFavorites && (
                <Favorites
                    favorites={favorites}
                    onToggle={toggleFavorite}
                    loading={loading}
                    busy={favoriteDisabled}
                    error={error}
                />
            )}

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
                    <main style={{ padding: "40px" }}>
                        <h1>해변 정보를 확인해 주세요.</h1>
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