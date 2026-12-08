import { useEffect, useState } from "react";
import {
    UserRound,
    MapPin,
    Download,
    Pencil,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Ellipsis,
} from "lucide-react";

import { api } from "../../api/client";
import LikeButton from "./LikeButton";
import CommentSection from "./CommentSection";

function PostCard({
    post,
    user,
    onEdit,
    onDelete,
    refreshKey,
    compact = false,
}) {
    const [media, setMedia] = useState([]);
    const [mediaError, setMediaError] = useState("");
    const [photoIndex, setPhotoIndex] = useState(0);
    const [menuOpen, setMenuOpen] = useState(false);

    const isOwner = user?.id === post.memberId;

    useEffect(() => {
        let active = true;

        api.postMedia(post.id)
            .then((data) => {
                if (!active) return;

                setMedia(data);
                setPhotoIndex(0);
                setMediaError("");
            })
            .catch((e) => {
                if (active) setMediaError(e.message);
            });

        return () => {
            active = false;
        };
    }, [post.id, refreshKey]);

    const photo = media[photoIndex];

    return (
        <article className="min-w-0 overflow-hidden border border-hair bg-white">
            {/* 작성자 정보 */}
            <div className="flex items-center gap-3 p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper">
                    <UserRound size={19} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                        {post.nickname}
                    </p>

                    <a
                        href={`#beach/${post.beachId}`}
                        className="mt-1 flex items-center gap-1 text-xs text-muted hover:text-buoy"
                    >
                        <MapPin size={12} />
                        {post.beachName}
                    </a>
                </div>

                {isOwner && (
                    <div className="relative">
                        <button
                            aria-label="게시물 관리"
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen((v) => !v)}
                            className="p-2"
                        >
                            <Ellipsis size={20} />
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 top-full z-20 w-32 border border-hair bg-white shadow-lg">
                                <button
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onEdit(post);
                                    }}
                                    className="flex w-full items-center gap-2 p-3 text-sm hover:bg-paper"
                                >
                                    <Pencil size={15} />
                                    수정
                                </button>

                                <button
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onDelete(post.id);
                                    }}
                                    className="flex w-full items-center gap-2 p-3 text-sm text-red-600 hover:bg-paper"
                                >
                                    <Trash2 size={15} />
                                    삭제
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 사진 슬라이드 */}
            {photo && (
                <div className="relative bg-paper">
                    <img
                        src={api.postMediaUrl(post.id, photo.id)}
                        alt={photo.fileName}
                        loading="lazy"
                        className={`w-full ${
                            compact
                                ? "aspect-square object-cover"
                                : "max-h-[650px] object-contain"
                        }`}
                    />
                    {photo.fileName?.startsWith("beach-provided-") && (
                        <span className="absolute left-3 top-3 bg-black/60 px-3 py-1 text-[10px] tracking-wide text-white">
                            해변 제공 사진
                        </span>
                    )}

                    {media.length > 1 && (
                        <>
                            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                                {photoIndex + 1} / {media.length}
                            </span>

                            <button
                                aria-label="이전 사진"
                                onClick={() =>
                                    setPhotoIndex(
                                        (i) =>
                                            (i - 1 + media.length) %
                                            media.length,
                                    )
                                }
                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                aria-label="다음 사진"
                                onClick={() =>
                                    setPhotoIndex((i) => (i + 1) % media.length)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow"
                            >
                                <ChevronRight size={18} />
                            </button>

                            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
                                {media.map((item, i) => (
                                    <button
                                        key={item.id}
                                        aria-label={`${i + 1}번째 사진`}
                                        onClick={() => setPhotoIndex(i)}
                                        className={`size-2 rounded-full ${
                                            photoIndex === i
                                                ? "bg-white"
                                                : "bg-white/40"
                                        }`}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    <a
                        href={api.postMediaDownloadUrl(post.id, photo.id)}
                        aria-label="사진 다운로드"
                        title="원본 다운로드"
                        className="absolute bottom-3 right-3 rounded-full bg-white/90 p-3 shadow"
                    >
                        <Download size={17} />
                    </a>
                </div>
            )}

            {mediaError && (
                <p className="p-4 text-xs text-muted">
                    사진을 불러오지 못했습니다.
                </p>
            )}

            {/* 게시물 내용 */}
            <div className="space-y-3 p-4">
                <CommentSection
                    postId={post.id}
                    user={user}
                    key={`comments-${post.id}-${user?.id ?? "guest"}`}
                    actions={
                        <LikeButton
                            postId={post.id}
                            user={user}
                            key={`like-${post.id}-${user?.id ?? "guest"}`}
                        />
                    }
                >
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">
                        <span className="mr-2 font-semibold">
                            {post.nickname}
                        </span>

                        {post.content}
                    </p>

                    <p className="mt-3 text-[11px] text-muted">
                        {new Date(post.createdAt).toLocaleString("ko-KR")}
                    </p>
                </CommentSection>
            </div>
        </article>
    );
}

export default PostCard;
