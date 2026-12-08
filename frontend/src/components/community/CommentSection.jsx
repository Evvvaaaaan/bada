import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { api } from "../../api/client";
import CommentItem from "./CommentItem";

function CommentSection({
                            postId, user, actions, children
                        }) {

    const [comments, setComments] = useState([]);
    const [open, setOpen] = useState(false);
    const [content, setContent] = useState("");
    const [replyTo, setReplyTo] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    // 댓글 조회
    useEffect(() => {
        let active = true;

        api.postComments(postId)
            .then(data => {
                if (active) setComments(data);
            })
            .catch(e => {
                if (active) setError(e.message);
            });

        return () => {
            active = false;
        };
    }, [postId]);

    const reloadComments = async () => {
        const data = await api.postComments(postId);
        setComments(data);
        setError("");
    };

    const requireLogin = () => {
        if (!user) {
            window.location.hash = "login";
            return false;
        }

        return true;
    };

    // 일반 댓글 및 대댓글 등록
    const submit = async e => {
        e.preventDefault();

        if (!requireLogin()) return;
        if (!content.trim() || busy) return;

        setBusy(true);
        setError("");

        try {
            await api.createComment(
                postId,
                content.trim(),
                replyTo?.id ?? null
            );

            setContent("");
            setReplyTo(null);

            await reloadComments();

        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

    // 댓글 수정
    const update = async (comment, newContent) => {

        await api.updateComment(
            postId,
            comment.id,
            newContent,
            comment.parentId
        );

        await reloadComments();
    };

    // 댓글 삭제
    const remove = async commentId => {

        if (busy) return;

        if (!window.confirm("댓글을 삭제하시겠습니까?")) {
            return;
        }

        setBusy(true);

        try {
            await api.deleteComment(postId, commentId);

            if (replyTo?.id === commentId) {
                setReplyTo(null);
            }

            await reloadComments();

        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

    const reply = comment => {
        if (!requireLogin()) return;

        setReplyTo(comment);
    };

    // 삭제되지 않은 댓글만 개수에 포함
    const count = comments.filter(
        comment => !comment.deleted
    ).length;

    // 일반 댓글만 추출
    const roots = comments.filter(
        comment =>
            comment.parentId === null &&
            (
                !comment.deleted ||
                comments.some(
                    child =>
                        child.parentId === comment.id &&
                        !child.deleted
                )
            )
    );

    return (
        <div className="w-full">

            {/* 좋아요 및 댓글 버튼 */}
            <div className="flex items-center gap-5">
                {actions}
                <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(prev => !prev)}
                className="inline-flex items-center gap-2 text-ink"
            >
                <MessageCircle size={24} strokeWidth={1.7} />

                <span className="text-sm font-medium">
                    {count}
                </span>
                </button>
            </div>

            {children}

            {/* 댓글 펼치기 */}
            {open && (
                <div className="mt-4 border-t border-hair pt-3">

                    {roots.length === 0 && (
                        <p className="py-3 text-xs text-muted">
                            첫 번째 댓글을 남겨보세요.
                        </p>
                    )}

                    {roots.map(comment => (
                        <div
                            key={comment.id}
                            className="border-b border-hair pb-2"
                        >
                            <CommentItem
                                comment={comment}
                                user={user}
                                onReply={reply}
                                onUpdate={update}
                                onDelete={remove}
                            />

                            {/* 대댓글 */}
                            <div className="ml-5 border-l border-hair pl-3">

                                {comments
                                    .filter(child =>
                                        child.parentId === comment.id &&
                                        !child.deleted
                                    )
                                    .map(child => (
                                        <CommentItem
                                            key={child.id}
                                            comment={child}
                                            user={user}
                                            onReply={reply}
                                            onUpdate={update}
                                            onDelete={remove}
                                        />
                                    ))}

                            </div>
                        </div>
                    ))}

                    {/* 답글 대상 표시 */}
                    {replyTo && (
                        <div className="mt-4 flex items-center justify-between bg-paper p-2 text-xs">

                            <span>
                                @{replyTo.nickname} 님에게 답글 작성
                            </span>

                            <button
                                aria-label="답글 작성 취소"
                                onClick={() => setReplyTo(null)}
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}

                    {/* 댓글 입력창 */}
                    {user ? (
                        <form
                            onSubmit={submit}
                            className="mt-4 flex items-center gap-3"
                        >
                            <input
                                value={content}
                                maxLength={500}
                                disabled={busy}
                                onChange={e => setContent(e.target.value)}
                                placeholder={
                                    replyTo
                                        ? "답글을 입력하세요."
                                        : "댓글을 입력하세요."
                                }
                                className="min-w-0 flex-1 border border-hair bg-white p-3 text-sm"
                            />

                            <button
                                type="submit"
                                disabled={busy || !content.trim()}
                                className="text-sm font-medium text-buoy disabled:opacity-40"
                            >
                                등록
                            </button>
                        </form>
                    ) : (
                        <button
                            onClick={() => {
                                window.location.hash = "login";
                            }}
                            className="mt-4 text-xs text-muted underline"
                        >
                            로그인 후 댓글을 작성할 수 있습니다.
                        </button>
                    )}

                </div>
            )}

            {error && (
                <p role="alert" className="mt-2 text-xs text-red-600">
                    {error}
                </p>
            )}

        </div>
    );
}

export default CommentSection;