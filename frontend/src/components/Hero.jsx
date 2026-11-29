import { ArrowDown, MapPin } from "lucide-react";

function Hero() {
    return (
        <section className="hero" id="home">

            <div className="hero-content">
                <p className="hero-label">
                    POHANG · EAST SEA · KOREA
                </p>

                <h1>
                    오늘, 당신이
                    <br />
                    바라던 바다<span>.</span>
                </h1>

                <p className="hero-description">
                    바다의 온도부터 파도의 높이까지.
                    <br />
                    포항의 바다를 데이터로 만나보세요.
                </p>

                <a href="#beaches" className="explore-button">
                    바다 탐색하기
                    <ArrowDown size={18} />
                </a>
            </div>

            <div className="hero-bottom">
                <span>
                    <MapPin size={16} />
                    POHANG, SOUTH KOREA
                </span>

                <span>SCROLL TO EXPLORE</span>
            </div>

        </section>
    );
}

export default Hero;