import CommentSection from "./CommentSection";
import LikeButton from "./LikeButton";
import { useEffect, useState } from "react";
import {
    UserRound,
    MapPin,
    Download,
    Pencil,
    Trash2
} from "lucide-react";
import { api } from "../../api/client";

function PostCard({ post, user, onEdit, onDelete, refreshKey }) {
    const [media, setMedia] = useState([]);
    const [mediaError, setMediaError] = useState("");

    const isOwner = user?.id === post.memberId;

    useEffect(() => {
        let active = true;

        api.postMedia(post.id)
            .then(data => {
                if (active) {
                    setMedia(data);
                    setMediaError("");
                }
            })
            .catch(e => {
                if (active) setMediaError(e.message);
            });

        return () => {
            active = false;
        };
    }, [post.id,refreshKey]);

    return (
        <article className="overflow-hidden border border-hair bg-white">

            {/* 작성자 정보 */}
            <div className="flex items-center gap-3 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-paper">
                    <UserRound size={20} />
                </div>

                <div className="flex-1">
                    <p className="text-sm font-semibold">
                        {post.nickname}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                        <MapPin size={12} />
                        {post.beachName}
                    </p>
                </div>

                {isOwner && (
                    <div className="flex gap-3">
                        <button
                            aria-label="게시물 수정"
                            onClick={() => onEdit(post)}
                        >
                            <Pencil size={16} />
                        </button>

                        <button
                            aria-label="게시물 삭제"
                            onClick={() => onDelete(post.id)}
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                )}
            </div>

            {/* 게시물 사진 */}
            {media.map(photo => (
                <div key={photo.id} className="relative">
                    <img
                        src={api.postMediaUrl(post.id, photo.id)}
                        alt={photo.fileName}
                        loading="lazy"
                        className="max-h-[650px] w-full object-contain bg-paper"
                    />

                    <a
                        href={api.postMediaDownloadUrl(
                            post.id,
                            photo.id
                        )}
                        aria-label="사진 다운로드"
                        title="원본 다운로드"
                        className="absolute bottom-4 right-4 rounded-full bg-white/90 p-3 shadow"
                    >
                        <Download size={18} />
                    </a>
                </div>
            ))}

            {mediaError && (
                <p className="p-4 text-sm text-muted">
                    사진을 불러오지 못했습니다.
                </p>
            )}

            {/* 게시물 내용 */}
            <div className="space-y-3 p-5">

                <div className="flex items-center gap-5">
                    <LikeButton
                        key={`${post.id}-${user?.id ?? "guest"}`}
                        postId={post.id}
                        user={user}
                    />
                </div>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                    {post.content}
                </p>

                <p className="text-xs text-muted">
                    {new Date(post.createdAt).toLocaleString("ko-KR")}
                </p>

                <CommentSection
                    key={`${post.id}-${user?.id ?? "guest"}`}
                    postId={post.id}
                    user={user}
                />

            </div>

        </article>
    );
}

export default PostCard;