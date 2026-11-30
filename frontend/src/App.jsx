
import { useEffect, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import BeachList from "./pages/BeachList";
import BeachDetail from "./pages/BeachDetail";
import { mockBeaches } from "./data/mockData";
import "./App.css";

const readHash = () => window.location.hash.slice(1) || "home";

function App() {
    const [route, setRoute] = useState(readHash);
    const [region, setRegion] = useState("ALL");
    const [keyword, setKeyword] = useState("");

    useEffect(() => {
        const handle = () => setRoute(readHash());

        window.addEventListener("hashchange", handle);

        return () => {
            window.removeEventListener("hashchange", handle);
        };
    }, []);

    const isDetail = route.startsWith("beach/");

    const beach = mockBeaches.find(
        (b) => String(b.id) === route.slice(6)
    );

    useEffect(() => {
        if (isDetail) {
            window.scrollTo({ top: 0, behavior: "instant" });
        } else {
            document.getElementById(route)?.scrollIntoView({
                behavior: "instant"
            });
        }
    }, [route, isDetail]);

    const handleExplore = () => {
        window.location.hash = "beaches";

        document.getElementById("beaches")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    return (
        <div className="app-shell">
            <div hidden={isDetail}>
                <Header />

                <main>
                    <Hero
                        searchTerm={keyword}
                        setSearchTerm={setKeyword}
                        selectedRegion={region}
                        setSelectedRegion={setRegion}
                        onExplore={handleExplore}
                        beaches={mockBeaches}
                    />

                    <BeachList
                        beaches={mockBeaches}
                        region={region}
                        setRegion={setRegion}
                        keyword={keyword}
                        setKeyword={setKeyword}
                    />
                </main>
            </div>

            {isDetail && (
                beach ? (
                    <BeachDetail
                        key={beach.id}
                        beach={beach}
                        beaches={mockBeaches}
                    />
                ) : (
                    <main style={{ padding: "40px" }}>
                        <h1>해변을 찾을 수 없습니다.</h1>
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
