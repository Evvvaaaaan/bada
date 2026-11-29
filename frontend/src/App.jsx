import Header from "./components/Header";
import Hero from "./components/Hero";
import "./App.css";

function App() {
  return (
      <>
        <Header />
        <Hero />

        <section id="beaches" className="beach-preview">
          <p>01 — EXPLORE THE COAST</p>
          <h2>당신의 다음 바다.</h2>
          <span>
                    포항의 해변과 오늘의 바다 상태를 확인해 보세요.
                </span>
        </section>
      </>
  );
}

export default App;