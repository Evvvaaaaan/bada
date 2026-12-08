import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { api } from "../../api/client";

function LikeButton({ postId, user }) {

    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    // 좋아요 상태 조회
    useEffect(() => {
        let active = true;

        api.postLikes(postId)
            .then(data => {
                if (active) {
                    setLiked(data.liked);
                    setLikeCount(data.likeCount);
                    setError("");
                }
            })
            .catch(e => {
                if (active) setError(e.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [postId, user?.id]);

    // 좋아요 등록 및 취소
    const toggleLike = async () => {

        if (!user) {
            window.location.hash = "login";
            return;
        }

        if (busy || loading) return;

        setBusy(true);
        setError("");

        try {
            const data = liked
                ? await api.removePostLike(postId)
                : await api.addPostLike(postId);

            setLiked(data.liked);
            setLikeCount(data.likeCount);

        } catch (e) {

            if (e.status === 401) {
                window.location.hash = "login";
            } else {
                setError(e.message);

                if (e.status === 409) {
                    try {
                        const data = await api.postLikes(postId);

                        setLiked(data.liked);
                        setLikeCount(data.likeCount);
                    } catch {
                        setError("좋아요 상태를 확인할 수 없습니다.");
                    }
                }
            }

        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            <button
                type="button"
                onClick={toggleLike}
                disabled={busy || loading}
                aria-label={liked ? "좋아요 취소" : "좋아요"}
                aria-pressed={liked}
                className="inline-flex items-center gap-2 transition disabled:opacity-50"
            >
                <Heart
                    size={25}
                    strokeWidth={1.7}
                    className={
                        liked
                            ? "fill-red-500 text-red-500"
                            : "text-ink hover:text-red-500"
                    }
                />

                <span className="text-sm font-medium">
                    {loading ? "-" : likeCount}
                </span>
            </button>

            {error && (
                <p
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

export default LikeButton;