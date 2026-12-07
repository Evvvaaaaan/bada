import { useEffect, useState } from "react";
import { Download, Images, X } from "lucide-react";
import { api } from "../api/client";

export default function BeachPhotoGallery({ beachId, beachName }) {
    const [result, setResult] = useState(null);
    const [selected, setSelected] = useState(null);

    // 해변별 사진 목록 조회
    useEffect(() => {
        let alive = true;

        api.beachPhotos(beachId)
            .then(data => {
                if (alive) {
                    setResult({
                        beachId,
                        photos: data,
                        error: ""
                    });
                }
            })
            .catch(e => {
                if (alive) {
                    setResult({
                        beachId,
                        photos: [],
                        error: e.message
                    });
                }
            });

        return () => {
            alive = false;
        };
    }, [beachId]);

    // ESC 키로 확대 사진 닫기
    useEffect(() => {
        if (!selected) return;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setSelected(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selected]);

    const loading = result?.beachId !== beachId;
    const photos = loading ? [] : result.photos;
    const error = loading ? "" : result.error;

    return (
        <section className="bg-paper px-4 py-20 text-ink
            sm:px-6 md:py-28">

            <div className="mx-auto max-w-[1400px] border-t
                border-hair pt-12">

                <div className="flex items-end justify-between
                    gap-4">

                    <div>
                        <p className="font-display text-[11px]
                            tracking-[0.24em] uppercase text-muted">
                            Gallery · Pohang
                        </p>

                        <h2 className="mt-3 font-serif text-[36px]
                            font-light sm:text-[48px]">
                            사진으로 만나는 바다
                        </h2>

                        <p className="mt-3 text-sm text-muted">
                            {beachName}의 아름다운 모습을
                            사진으로 만나보세요.
                        </p>
                    </div>

                    <span className="text-sm text-muted">
                        {photos.length} Photos
                    </span>
                </div>

                {loading ? (
                    <p className="py-16 text-center text-sm text-muted">
                        사진을 불러오는 중...
                    </p>
                ) : error ? (
                    <p role="alert"
                       className="py-12 text-center text-sm text-red-600">
                        {error}
                    </p>
                ) : photos.length === 0 ? (
                    <div className="mt-8 flex flex-col items-center
                        gap-4 border border-hair py-16 text-muted">

                        <Images size={42} strokeWidth={1} />

                        <p className="text-sm">
                            아직 등록된 사진이 없습니다.
                        </p>
                    </div>
                ) : (
                    <div className="mt-10 grid gap-5
                        sm:grid-cols-2 lg:grid-cols-3">

                        {photos.map(photo => (
                            <article key={photo.id}>

                                <button
                                    type="button"
                                    onClick={() => setSelected(photo)}
                                    className="group block w-full
                                    overflow-hidden bg-abyss"
                                >
                                    <img
                                        src={api.beachPhotoUrl(
                                            beachId, photo.id
                                        )}
                                        alt={photo.fileName}
                                        loading="lazy"
                                        className="aspect-[4/3] w-full
                                        object-cover transition
                                        duration-700
                                        group-hover:scale-105"
                                    />
                                </button>

                                <div className="flex items-center
                                    justify-between gap-3
                                    border-b border-hair py-4">

                                    <div className="min-w-0">
                                        <p className="truncate text-sm">
                                            {photo.fileName}
                                        </p>

                                        <p className="mt-1 text-xs
                                            text-muted">
                                            {(photo.fileSize / 1024)
                                                .toFixed(1)} KB
                                        </p>
                                    </div>

                                    <a
                                        href={api.beachPhotoDownloadUrl(
                                            beachId, photo.id
                                        )}
                                        className="inline-flex shrink-0
                                        items-center gap-2 border
                                        border-ink/20 px-3 py-2
                                        text-xs transition
                                        hover:bg-ink hover:text-white"
                                    >
                                        <Download size={15} />
                                        다운로드
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            {/* 사진 확대 보기 */}
            {selected && (
                <div
                    className="fixed inset-0 z-[100] flex
                    items-center justify-center bg-black/90 p-6"
                    onClick={() => setSelected(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="사진 확대 보기"
                >
                    <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="absolute right-6 top-6 text-white"
                        aria-label="확대 화면 닫기"
                        autoFocus
                    >
                        <X size={30} />
                    </button>

                    <div
                        onClick={e => e.stopPropagation()}
                        className="flex max-h-[90vh] max-w-full
                        flex-col items-center gap-4"
                    >
                        <img
                            src={api.beachPhotoUrl(
                                beachId, selected.id
                            )}
                            alt={selected.fileName}
                            className="max-h-[75vh] max-w-full
                            object-contain"
                        />

                        <a
                            href={api.beachPhotoDownloadUrl(
                                beachId, selected.id
                            )}
                            className="inline-flex items-center
                            gap-2 border border-white/40 px-5
                            py-3 text-sm text-white
                            hover:bg-white hover:text-black"
                        >
                            <Download size={16} />
                            원본 다운로드
                        </a>
                    </div>
                </div>
            )}
        </section>
    );
}