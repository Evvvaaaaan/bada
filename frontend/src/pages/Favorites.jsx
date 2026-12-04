import { ArrowLeft, Heart, MapPin } from "lucide-react";
import FavoriteButton from "../components/FavoriteButton";
import {
    beachImage,
    fallbackImage,
    regionName
} from "../data/oceanUi";

export default function Favorites({
                                      favorites,
                                      onToggle,
                                      loading,
                                      busy,
                                      error
                                  }) {
    return (
        <main className="favorites-page">

            <a href="#home" className="favorites-back">
                <ArrowLeft size={18} />
                홈으로 돌아가기
            </a>

            <div className="favorites-heading">
                <p>MY FAVORITES</p>
                <h1>내가 바라던 바다.</h1>
                <span>
                    다시 찾아가고 싶은 바다를 모아보세요.
                </span>
            </div>

            <p className="favorites-count">
                저장한 해변 {favorites.length}개
            </p>

            {error && (
                <p className="favorites-error" role="alert">
                    {error}
                </p>
            )}

            {loading ? (
                <p>즐겨찾기를 불러오는 중입니다.</p>
            ) : favorites.length === 0 ? (
                <div className="favorites-empty">
                    <Heart size={44} />
                    <h2>아직 저장한 바다가 없어요.</h2>
                    <p>마음에 드는 해변을 저장해 보세요.</p>
                    <a href="#beaches">해변 탐색하기</a>
                </div>
            ) : (
                <div className="favorites-grid">
                    {favorites.map((favorite) => (
                        <article
                            className="favorites-card"
                            key={favorite.id}
                        >
                            <a href={`#beach/${favorite.beachId}`}>
                                <img
                                    src={beachImage({
                                        name: favorite.beachName
                                    })}
                                    alt={favorite.beachName}
                                    onError={fallbackImage}
                                />

                                <div className="favorites-card-body">
                                    <h3>{favorite.beachName}</h3>
                                    <p>
                                        <MapPin size={15} />
                                        포항시 {regionName(favorite.region)}
                                    </p>
                                </div>
                            </a>

                            <FavoriteButton
                                active={true}
                                disabled={busy}
                                onClick={() =>
                                    onToggle(favorite.beachId)
                                }
                            />
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}