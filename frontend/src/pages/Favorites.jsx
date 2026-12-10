import { ArrowLeft, ArrowRight, Star } from "lucide-react";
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
        <main className="min-h-screen bg-paper px-4 py-12 text-ink sm:px-6 md:py-20">
            <div className="mx-auto max-w-[1400px]">

                <a
                    href="#home"
                    className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-ink"
                >
                    <ArrowLeft size={16} />
                    홈으로 돌아가기
                </a>

                {/* 페이지 제목 */}
                <div className="mt-16 border-b border-hair pb-10">
                    <p className="font-display text-[11px] tracking-[0.2em] text-muted uppercase">
                        My Favorites
                    </p>

                    <h1 className="mt-5 font-serif text-[44px] leading-tight font-light sm:text-[60px] md:text-[76px]">
                        내가 바라던 바다.
                    </h1>

                    <p className="mt-5 text-sm text-muted">
                        다시 찾아가고 싶은 바다를 모아보세요.
                    </p>
                </div>

                <p
                    className="my-6 font-display text-[11px] tracking-[0.2em] text-muted uppercase"
                    aria-live="polite"
                >
                    저장한 해변 {favorites.length}개
                </p>

                {error && (
                    <p
                        role="alert"
                        className="mb-6 border border-buoy p-4 text-sm text-ink"
                    >
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="py-20 text-center text-muted">
                        즐겨찾기를 불러오는 중입니다.
                    </p>
                ) : favorites.length === 0 ? (
                    !error && (
                        <div className="flex flex-col items-center border border-hair py-24 text-center">
                            <Star
                                size={42}
                                strokeWidth={1}
                                className="text-buoy"
                            />

                            <h2 className="mt-6 font-serif text-3xl font-light">
                                아직 저장한 바다가 없어요.
                            </h2>

                            <p className="mt-4 text-sm text-muted">
                                마음에 드는 해변을 저장해 보세요.
                            </p>

                            <a
                                href="#beaches"
                                className="mt-8 inline-flex items-center gap-3 bg-buoy px-6 py-3 text-sm text-white"
                            >
                                해변 탐색하기
                                <ArrowRight size={15} />
                            </a>
                        </div>
                    )
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {favorites.map(favorite => (
                            <article
                                key={favorite.id}
                                className="relative overflow-hidden border border-hair"
                            >
                                <a href={`#beach/${favorite.beachId}`}>
                                    <div className="overflow-hidden">
                                        <img
                                            src={beachImage({
                                                name: favorite.beachName
                                            })}
                                            alt={favorite.beachName}
                                            onError={fallbackImage}
                                            className="h-64 w-full object-cover transition duration-500 hover:scale-105"
                                        />
                                    </div>

                                    <div className="p-6">
                                        <p className="font-display text-[11px] tracking-[0.2em] text-muted uppercase">
                                            Pohang · {regionName(favorite.region)}
                                        </p>

                                        <div className="mt-3 flex items-center justify-between gap-3">
                                            <h3 className="font-serif text-2xl font-light">
                                                {favorite.beachName}
                                            </h3>

                                            <ArrowRight size={18} />
                                        </div>
                                    </div>
                                </a>

                                <div className="absolute top-4 right-4">
                                    <FavoriteButton
                                        active={true}
                                        onPhoto
                                        disabled={busy}
                                        onClick={() =>
                                            onToggle(favorite.beachId)
                                        }
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}