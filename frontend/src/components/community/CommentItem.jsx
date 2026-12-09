import { useState } from "react";
import { UserRound } from "lucide-react";

function CommentItem({
                         comment,
                         user,
                         onReply,
                         onUpdate,
                         onDelete
                     }) {
    const [editing, setEditing] = useState(false);
    const [content, setContent] = useState(comment.content);
    const [busy, setBusy] = useState(false);

    const isOwner =
        !!user &&
        user.id === comment.memberId &&
        !comment.deleted;

    const save = async () => {
        if (!content.trim() || busy) return;

        setBusy(true);

        try {
            await onUpdate(comment, content.trim());
            setEditing(false);
        } catch (e) {
            alert(e.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex items-start gap-3 py-3">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper">
                <UserRound size={16} />
            </div>

            <div className="min-w-0 flex-1">

                {!comment.deleted && (
                    <p className="text-xs font-semibold">
                        {comment.nickname}
                    </p>
                )}

                {editing ? (
                    <div className="mt-2">
                        <textarea
                            value={content}
                            maxLength={500}
                            disabled={busy}
                            onChange={e => setContent(e.target.value)}
                            className="w-full border border-hair bg-white p-2 text-sm"
                        />

                        <div className="mt-2 flex gap-3 text-xs">
                            <button
                                disabled={busy}
                                onClick={save}
                                className="text-buoy"
                            >
                                저장
                            </button>

                            <button
                                disabled={busy}
                                onClick={() => {
                                    setContent(comment.content);
                                    setEditing(false);
                                }}
                            >
                                취소
                            </button>
                        </div>
                    </div>
                ) : (
                    <p className={`mt-1 whitespace-pre-wrap break-words text-sm ${
                        comment.deleted ? "text-muted italic" : ""
                    }`}>
                        {comment.content}
                    </p>
                )}

                {!comment.deleted && !editing && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">

                        <span>
                            {new Date(comment.createdAt)
                                .toLocaleString("ko-KR")}
                        </span>

                        {comment.parentId === null && (
                            <button onClick={() => onReply(comment)}>
                                답글 달기
                            </button>
                        )}

                        {isOwner && (
                            <>
                                <button onClick={() => {
                                    setContent(comment.content);
                                    setEditing(true);
                                }}>
                                    수정
                                </button>

                                <button
                                    onClick={() => onDelete(comment.id)}
                                >
                                    삭제
                                </button>
                            </>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
}

export default CommentItem;