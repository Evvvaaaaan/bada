import Header from "./components/Header";
import Hero from "./components/Hero";
import BeachList from "./pages/BeachList";
import { mockBeaches } from "./data/mockData";
import "./App.css";

function App() {
    return (
        <>
            <Header />
            <main>
                <Hero />
                <BeachList beaches={mockBeaches} />
            </main>
        </>
    );
}

export default App;
