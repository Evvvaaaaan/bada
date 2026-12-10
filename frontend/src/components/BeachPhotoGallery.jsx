import { useEffect, useState } from "react";
import { Download, Images, X } from "lucide-react";
import { api } from "../api/client";

// 커뮤니티에 이 해변으로 올라온 게시물의 사진 (최근 게시물 20개, 이미지만)
async function communityPhotos(beachId, beachName) {
    const page = await api.posts(beachId, 0, 20);
    const lists = await Promise.all(
        page.content.map(post => api.postMedia(post.id).catch(() => []))
    );

    return lists
        .flat()
        .filter(media => media.mediaType === "IMAGE")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(media => ({
            key: `post-${media.id}`,
            src: api.postMediaUrl(media.postId, media.id),
            downloadUrl: api.postMediaDownloadUrl(media.postId, media.id),
            alt: `${beachName} 커뮤니티 사진`
        }));
}

export default function BeachPhotoGallery({ beachId, beachName }) {
    const [result, setResult] = useState(null);
    const [selected, setSelected] = useState(null);

    // 해변 사진 + 커뮤니티 사진 조회 (커뮤니티 조회가 실패해도 해변 사진은 보여준다)
    useEffect(() => {
        let alive = true;

        Promise.all([
            api.beachPhotos(beachId),
            communityPhotos(beachId, beachName).catch(() => [])
        ])
            .then(([beachPhotos, community]) => {
                if (alive) {
                    setResult({
                        beachId,
                        photos: [
                            ...beachPhotos.map(photo => ({
                                key: `beach-${photo.id}`,
                                src: api.beachPhotoUrl(beachId, photo.id),
                                downloadUrl: api.beachPhotoDownloadUrl(beachId, photo.id),
                                alt: photo.fileName
                            })),
                            ...community
                        ],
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
    }, [beachId, beachName]);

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
                            사진으로 만나보세요. 커뮤니티에 올라온
                            사진도 함께 모았습니다.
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
                            <button
                                key={photo.key}
                                type="button"
                                onClick={() => setSelected(photo)}
                                className="group block w-full
                                overflow-hidden bg-abyss"
                            >
                                <img
                                    src={photo.src}
                                    alt={photo.alt}
                                    loading="lazy"
                                    className="aspect-[4/3] w-full
                                    object-cover transition
                                    duration-700
                                    group-hover:scale-105"
                                />
                            </button>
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
                            src={selected.src}
                            alt={selected.alt}
                            className="max-h-[75vh] max-w-full
                            object-contain"
                        />

                        <a
                            href={selected.downloadUrl}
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
