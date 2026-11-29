
import { Thermometer, Waves, MapPin, ArrowUpRight } from "lucide-react";

const beachImages = {
    "영일대해수욕장": "/images/yeongildae.jpg",
    "월포해수욕장": "/images/wolpo.jpg",
    "구룡포해수욕장": "/images/guryongpo.jpg",
    "도구해수욕장": "/images/dogu.jpg"
};

function BeachCard({ beach }) {
    const latest = beach.latest;
    const region = beach.region === "BUK" ? "북구" : "남구";

    return (
        <article className="beach-card">
            <div className="beach-image">
                <img
                    src={
                        beachImages[beach.name.replace(/\s/g, "")]
                        || "/images/ocean-hero.jpg"
                    }
                    alt={beach.name}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/ocean-hero.jpg";
                    }}
                />

                <span className="beach-region">
                    <MapPin size={13} />
                    {region}
                </span>
            </div>

            <div className="beach-card-content">
                <div className="beach-card-title">
                    <h3>{beach.name}</h3>
                    <ArrowUpRight size={20} />
                </div>

                {latest ? (
                    <>
                        <div className="beach-metrics">
                            <div>
                                <Thermometer size={18} />
                                <span>수온</span>
                                <strong>
                                    {latest.waterTemp != null
                                        ? `${latest.waterTemp}°C`
                                        : "-"}
                                </strong>
                            </div>

                            <div>
                                <Waves size={18} />
                                <span>파고</span>
                                <strong>
                                    {latest.waveHeight != null
                                        ? `${latest.waveHeight}m`
                                        : "-"}
                                </strong>
                            </div>
                        </div>

                        <p className="beach-observed">
                            최근 관측: {latest.observedAt?.replace("T", " ")}
                        </p>
                    </>
                ) : (
                    <p className="beach-no-data">
                        아직 관측 정보가 없습니다.
                    </p>
                )}
            </div>
        </article>
    );
}

export default BeachCard;
