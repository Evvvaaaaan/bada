import {
    Thermometer,
    Waves,
    MapPin,
    ArrowUpRight
} from "lucide-react";

import {
    beachImage,
    fallbackImage,
    regionName,
    timeText
} from "../data/oceanUi";

import FavoriteButton from "./FavoriteButton";

function BeachCard({
                       beach,
                       isFavorite,
                       onToggleFavorite,
                       favoriteBusy
                   }) {
    const latest = beach.latest;

    return (
        <div className="beach-card-wrap">
            <a
                className="beach-card"
                href={`#beach/${beach.id}`}
                aria-label={`${beach.name} 상세 관측 정보`}
            >
                <div className="beach-image">
                    <img
                        src={beachImage(beach)}
                        alt={beach.name}
                        onError={fallbackImage}
                    />

                    <span className="beach-region">
                        <MapPin size={13} />
                        {regionName(beach.region)}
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
                                        {latest.waterTemp == null
                                            ? "—"
                                            : `${latest.waterTemp}°C`}
                                    </strong>
                                </div>

                                <div>
                                    <Waves size={18} />
                                    <span>파고</span>
                                    <strong>
                                        {latest.waveHeight == null
                                            ? "—"
                                            : `${latest.waveHeight}m`}
                                    </strong>
                                </div>
                            </div>

                            <p className="beach-observed">
                                최근 관측:
                                {" "}
                                {timeText(latest.observedAt)}
                            </p>
                        </>
                    ) : (
                        <p className="beach-no-data">
                            아직 관측 정보가 없습니다.
                        </p>
                    )}
                </div>
            </a>

            <FavoriteButton
                active={isFavorite}
                disabled={favoriteBusy}
                onClick={() => onToggleFavorite(beach.id)}
            />
        </div>
    );
}

export default BeachCard;