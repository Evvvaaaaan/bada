import { useEffect, useState } from "react";
import {
    Plus, Waves, MapPin, LayoutGrid, List,
    ChevronLeft, ChevronRight, ArrowUpRight
} from "lucide-react";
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
    const [view, setView] = useState("feed");

    const [formOpen, setFormOpen] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        api.posts(beachId, page)
            .then(data => {
                if (!active) return;

                setPosts(data.content);
                setLast(data.last);
                setError("");

                if (data.content.length === 0 && page > 0) {
                    setPage(page - 1);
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

    const changeBeach = value => {
        const next = String(value);

        if (next === beachId && page === 0) return;

        setLoading(true);
        setPage(0);
        setBeachId(next);
    };

    const changePage = value => {
        setLoading(true);
        setPage(value);
    };

    const handleWrite = () => {
        if (!user) {
            window.location.hash = "login";
            return;
        }

        setEditingPost(null);
        setFormOpen(true);
    };

    const handleEdit = post => {
        setEditingPost(post);
        setFormOpen(true);
    };

    const handleDelete = async id => {
        if (!window.confirm("게시물을 삭제하시겠습니까?")) return;

        try {
            await api.deletePost(id);
            reloadPosts();
        } catch (e) {
            alert(e.message);
        }
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingPost(null);
        reloadPosts();
    };

    const handleSuccess = () => {
        if (!editingPost) {
            setPage(0);
            setBeachId("");
        }

        closeForm();
    };

    const selectedBeach = beaches.find(
        beach => String(beach.id) === beachId
    );

    return (
        <main
            data-nav-theme="light"
            className="min-h-screen bg-paper px-4 pb-24 pt-32 text-ink sm:px-8"
        >
            <div className="mx-auto max-w-[1440px]">

                {/* 커뮤니티 제목 */}
                <section className="border-b border-hair pb-10">
                    <p className="mb-4 text-[11px] tracking-[0.25em] text-muted">
                        OCEAN STORIES — POHANG
                    </p>

                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <h1 className="font-serif text-4xl font-light sm:text-6xl">
                                우리가 만난 바다.
                            </h1>

                            <p className="mt-5 text-sm text-muted">
                                서로 다른 순간, 하나의 바다.
                                당신의 바다 이야기를 들려주세요.
                            </p>
                        </div>

                        <button
                            onClick={handleWrite}
                            className="inline-flex items-center gap-2 bg-buoy px-6 py-3 text-sm text-white hover:opacity-80"
                        >
                            <Plus size={18} />
                            이야기 남기기
                        </button>
                    </div>
                </section>

                {/* 모바일 해변 필터 */}
                <div className="mt-6 lg:hidden">
                    <select
                        aria-label="해변별 게시물 필터"
                        value={beachId}
                        onChange={e => changeBeach(e.target.value)}
                        className="w-full border border-hair bg-white p-3 text-sm"
                    >
                        <option value="">전체 해변</option>
                        {beaches.map(beach => (
                            <option key={beach.id} value={beach.id}>
                                {beach.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 전체 레이아웃 */}
                <div className="mt-8 grid items-start gap-8 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_250px]">

                    {/* 왼쪽 해변 필터 */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-28">
                            <p className="mb-3 text-[10px] tracking-[0.2em] text-muted">
                                EXPLORE
                            </p>

                            <h2 className="mb-5 font-serif text-2xl">
                                해변별 이야기
                            </h2>

                            <div className="space-y-1">
                                <button
                                    onClick={() => changeBeach("")}
                                    className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm ${
                                        beachId === ""
                                            ? "bg-ink text-white"
                                            : "hover:bg-ink/5"
                                    }`}
                                >
                                    <LayoutGrid size={16} />
                                    전체 해변
                                </button>

                                {beaches.map(beach => (
                                    <button
                                        key={beach.id}
                                        onClick={() => changeBeach(beach.id)}
                                        className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm ${
                                            beachId === String(beach.id)
                                                ? "bg-ink text-white"
                                                : "hover:bg-ink/5"
                                        }`}
                                    >
                                        <MapPin size={15} />
                                        {beach.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* 중앙 게시물 피드 */}
                    <section className="min-w-0">
                        <div className="mb-5 flex items-center justify-between border-b border-hair pb-4">
                            <div>
                                <h2 className="text-lg font-medium">
                                    {selectedBeach?.name || "최신 이야기"}
                                </h2>

                                <p className="mt-1 text-xs text-muted">
                                    OCEAN COMMUNITY
                                </p>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    aria-label="피드형 보기"
                                    aria-pressed={view === "feed"}
                                    onClick={() => setView("feed")}
                                    className={`border border-hair p-2 ${
                                        view === "feed"
                                            ? "bg-ink text-white"
                                            : "bg-white"
                                    }`}
                                >
                                    <List size={19} />
                                </button>

                                <button
                                    aria-label="갤러리형 보기"
                                    aria-pressed={view === "grid"}
                                    onClick={() => setView("grid")}
                                    className={`border border-hair p-2 ${
                                        view === "grid"
                                            ? "bg-ink text-white"
                                            : "bg-white"
                                    }`}
                                >
                                    <LayoutGrid size={19} />
                                </button>
                            </div>
                        </div>

                        {loading ? (
                            <p className="py-24 text-center text-sm text-muted">
                                바다 이야기를 불러오는 중입니다.
                            </p>
                        ) : error ? (
                            <div className="py-20 text-center">
                                <p role="alert">{error}</p>
                                <button
                                    onClick={reloadPosts}
                                    className="mt-4 text-sm underline"
                                >
                                    다시 시도
                                </button>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 border border-hair bg-white text-muted">
                                <Waves size={45} strokeWidth={1} />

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
                            <div className={
                                view === "grid"
                                    ? "grid grid-cols-1 items-start gap-4 sm:grid-cols-2"
                                    : "mx-auto max-w-[680px] space-y-6"
                            }>
                                {posts.map(post => (
                                    <PostCard
                                        key={post.id}
                                        post={post}
                                        user={user}
                                        compact={view === "grid"}
                                        refreshKey={refreshKey}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        )}

                        {!loading && !error && (
                            <div className="flex items-center justify-center gap-6 py-8">
                                <button
                                    aria-label="이전 페이지"
                                    disabled={page === 0}
                                    onClick={() => changePage(page - 1)}
                                    className="border border-hair p-2 disabled:opacity-30"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="text-sm">{page + 1}</span>

                                <button
                                    aria-label="다음 페이지"
                                    disabled={last}
                                    onClick={() => changePage(page + 1)}
                                    className="border border-hair p-2 disabled:opacity-30"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </section>

                    {/* 오른쪽 해변 정보 */}
                    <aside className="hidden xl:block">
                        <div className="sticky top-28 space-y-8">
                            <section className="bg-ink p-6 text-white">
                                <Waves size={30} strokeWidth={1} />

                                <p className="mt-5 text-[10px] tracking-[0.2em] opacity-60">
                                    OCEAN TODAY
                                </p>

                                <h2 className="mt-3 font-serif text-3xl">
                                    오늘의 바다.
                                </h2>

                                <p className="mt-4 text-xs leading-relaxed opacity-70">
                                    지금 바다의 수온과 파도,
                                    해양 관측 정보를 확인하세요.
                                </p>

                                <a
                                    href="#now"
                                    className="mt-6 flex items-center justify-between border-t border-white/20 pt-4 text-xs"
                                >
                                    실시간 바다 정보
                                    <ArrowUpRight size={15} />
                                </a>
                            </section>

                            <section>
                                <p className="mb-3 text-[10px] tracking-[0.2em] text-muted">
                                    DISCOVER
                                </p>

                                <h2 className="mb-4 font-serif text-2xl">
                                    해변 둘러보기
                                </h2>

                                {beaches.slice(0, 6).map(beach => (
                                    <a
                                        key={beach.id}
                                        href={`#beach/${beach.id}`}
                                        className="flex items-center justify-between border-b border-hair py-4 text-sm hover:text-buoy"
                                    >
                                        {beach.name}
                                        <ArrowUpRight size={15} />
                                    </a>
                                ))}
                            </section>

                            <p className="text-[10px] leading-relaxed text-muted">
                                바라던 바다. © 2026
                                <br />
                                OCEAN STORIES FROM POHANG
                            </p>
                        </div>
                    </aside>
                </div>
            </div>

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