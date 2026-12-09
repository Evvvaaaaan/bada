import { useEffect, useState } from "react";
import { Plus, Waves } from "lucide-react";
import { api } from "../api/client";
import PostCard from "../components/community/PostCard";
import PostForm from "../components/community/PostForm";

function Community({ user, beaches = [] }) {
    const [posts, setPosts] = useState([]);
    const [beachId, setBeachId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(0);
    const [last, setLast] = useState(true);

    // 게시물 작성 및 수정 상태
    const [formOpen, setFormOpen] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // 게시물 목록 조회
    useEffect(() => {
        let active = true;

        api.posts(beachId, page)
            .then(data => {
                if (active) {
                    setPosts(data.content);
                    setLast(data.last);
                    setError("");

                    if (
                        data.content.length === 0 &&
                        page > 0
                    ) {
                        setPage(page - 1);
                    }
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
    }, [beachId, page, refreshKey]);

    const reloadPosts = () => {
        setLoading(true);
        setRefreshKey(prev => prev + 1);
    };

    // 해변별 필터
    const changeBeach = value => {
        setLoading(true);
        setPage(0);
        setBeachId(value);
    };

    // 페이지 이동
    const changePage = value => {
        setLoading(true);
        setPage(value);
    };

    // 글쓰기
    const handleWrite = () => {
        if (!user) {
            window.location.hash = "login";
            return;
        }

        setEditingPost(null);
        setFormOpen(true);
    };

    // 게시물 수정
    const handleEdit = post => {
        setEditingPost(post);
        setFormOpen(true);
    };

    // 게시물 삭제
    const handleDelete = async id => {
        if (!window.confirm("게시물을 삭제하시겠습니까?")) {
            return;
        }

        try {
            await api.deletePost(id);

            reloadPosts();
        } catch (e) {
            alert(e.message);
        }
    };

    // 작성 모달 닫기
    const closeForm = () => {
        setFormOpen(false);
        setEditingPost(null);

        reloadPosts();
    };

    // 등록 및 수정 성공
    const handleSuccess = () => {
        if (!editingPost) {
            setPage(0);
            setBeachId("");
        }

        closeForm();
    };

    return (
        <main
            data-nav-theme="light"
            className="min-h-screen bg-paper px-6 pb-24 pt-36 text-ink"
        >
            <div className="mx-auto max-w-6xl">

                {/* 커뮤니티 제목 */}
                <div className="border-b border-hair pb-10">
                    <p className="mb-4 text-xs tracking-[0.3em] text-muted">
                        OCEAN COMMUNITY
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <h1 className="font-serif text-5xl font-light md:text-7xl">
                                우리의 바다 이야기.
                            </h1>

                            <p className="mt-5 text-sm text-muted">
                                당신이 만난 바다의 순간을 공유하세요.
                            </p>
                        </div>

                        <button
                            onClick={handleWrite}
                            className="inline-flex items-center gap-2 bg-buoy px-6 py-3 text-sm text-white hover:opacity-80"
                        >
                            <Plus size={18} />
                            글쓰기
                        </button>
                    </div>
                </div>

                {/* 해변 필터 */}
                <div className="flex items-center justify-between gap-4 border-b border-hair py-6">
                    <p className="text-sm text-muted">
                        바다에서 만난 이야기
                    </p>

                    <select
                        aria-label="해변 선택"
                        value={beachId}
                        onChange={e => changeBeach(e.target.value)}
                        className="max-w-[180px] border border-hair bg-white px-4 py-3 text-sm"
                    >
                        <option value="">
                            전체 해변
                        </option>

                        {beaches.map(beach => (
                            <option
                                key={beach.id}
                                value={beach.id}
                            >
                                {beach.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 게시물 목록 */}
                <div className="mx-auto mt-10 max-w-2xl space-y-8">

                    {loading ? (
                        <p className="py-20 text-center text-muted">
                            게시물을 불러오는 중입니다.
                        </p>
                    ) : error ? (
                        <div className="py-20 text-center">
                            <p role="alert" className="text-muted">
                                {error}
                            </p>

                            <button
                                onClick={reloadPosts}
                                className="mt-4 text-sm underline"
                            >
                                다시 시도
                            </button>
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-muted">
                            <Waves size={48} strokeWidth={1} />

                            <p className="font-serif text-2xl">
                                아직 바다 이야기가 없습니다.
                            </p>

                            <button
                                onClick={handleWrite}
                                className="text-sm underline"
                            >
                                첫 번째 이야기 남기기
                            </button>
                        </div>
                    ) : (
                        posts.map(post => (
                            <PostCard
                                key={post.id}
                                post={post}
                                user={user}
                                refreshKey={refreshKey}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))
                    )}

                    {/* 페이지 이동 */}
                    {!loading && !error && (
                        <div className="flex items-center justify-center gap-6 py-6">
                            <button
                                disabled={page === 0}
                                onClick={() => changePage(page - 1)}
                                className="text-sm disabled:opacity-30"
                            >
                                이전
                            </button>

                            <span className="text-sm">
                                {page + 1}
                            </span>

                            <button
                                disabled={last}
                                onClick={() => changePage(page + 1)}
                                className="text-sm disabled:opacity-30"
                            >
                                다음
                            </button>
                        </div>
                    )}

                </div>
            </div>

            {/* 게시물 작성 및 수정 모달 */}
            {formOpen && (
                <PostForm
                    beaches={beaches}
                    post={editingPost}
                    selectedBeachId={beachId}
                    onClose={closeForm}
                    onSuccess={handleSuccess}
                />
            )}

        </main>
    );
}

export default Community;