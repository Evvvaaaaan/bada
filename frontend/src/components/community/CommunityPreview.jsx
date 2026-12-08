import { useEffect, useState } from "react";
import { ArrowUpRight, Waves, MapPin } from "lucide-react";
import { api } from "../../api/client";

function PreviewCard({ post }) {
    const [photo, setPhoto] = useState(null);

    useEffect(() => {
        let active = true;

        api.postMedia(post.id)
            .then(data => {
                if (active) {
                    setPhoto(data[0] || null);
                }
            })
            .catch(() => {
                if (active) setPhoto(null);
            });

        return () => {
            active = false;
        };
    }, [post.id]);

    return (
        <a
            href="#community"
            className="group block min-w-0"
        >
            <div className="aspect-[4/3] overflow-hidden bg-ink/5">

                {photo ? (
                    <img
                        src={api.postMediaUrl(post.id, photo.id)}
                        alt={post.beachName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-muted">
                        <Waves size={40} strokeWidth={1} />
                        <span className="text-xs">
                            바다 이야기.
                        </span>
                    </div>
                )}

            </div>

            <div className="border-b border-hair py-5">
                <p className="flex items-center gap-1 text-xs text-muted">
                    <MapPin size={13} />
                    {post.beachName}
                </p>

                <div className="mt-3 flex items-start justify-between gap-3">
                    <p className="line-clamp-2 break-words text-lg leading-relaxed">
                        {post.content}
                    </p>

                    <ArrowUpRight
                        size={19}
                        className="shrink-0 transition-colors group-hover:text-buoy"
                    />
                </div>

                <p className="mt-4 text-xs text-muted">
                    {post.nickname}
                </p>
            </div>
        </a>
    );
}

function CommunityPreview() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        api.posts("", 0)
            .then(data => {
                if (active) {
                    setPosts(data.content.slice(0, 3));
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
    }, []);

    return (
        <section
            id="community-preview"
            data-nav-theme="light"
            className="bg-paper px-6 py-24 text-ink sm:px-12 lg:py-32"
        >
            <div className="mx-auto max-w-7xl">

                <p className="mb-5 text-xs tracking-[0.25em] text-muted">
                    OCEAN STORIES
                </p>

                <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <h2 className="font-serif text-4xl font-light sm:text-6xl">
                            당신이 만난 바다.
                        </h2>

                        <p className="mt-5 text-sm text-muted">
                            사람들이 기록한 바다의 순간을 만나보세요.
                        </p>
                    </div>

                    <a
                        href="#community"
                        className="flex items-center gap-2 border-b border-buoy pb-2 text-sm text-buoy"
                    >
                        전체 이야기 보기
                        <ArrowUpRight size={17} />
                    </a>
                </div>

                {loading ? (
                    <p className="py-20 text-center text-sm text-muted">
                        이야기를 불러오는 중입니다.
                    </p>
                ) : error ? (
                    <p role="alert" className="py-20 text-center text-sm text-muted">
                        바다 이야기를 불러오지 못했습니다.
                    </p>
                ) : posts.length === 0 ? (
                    <div className="border border-hair py-20 text-center">
                        <Waves
                            size={40}
                            strokeWidth={1}
                            className="mx-auto mb-4"
                        />

                        <p>첫 번째 바다 이야기를 남겨보세요.</p>

                        <a
                            href="#community"
                            className="mt-4 inline-block text-sm text-buoy"
                        >
                            이야기 남기기
                        </a>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map(post => (
                            <PreviewCard
                                key={post.id}
                                post={post}
                            />
                        ))}
                    </div>
                )}

                <div className="mt-12 text-center">
                    <a
                        href="#community"
                        className="inline-flex items-center gap-3 border border-hair px-8 py-4 text-sm transition-colors hover:bg-ink hover:text-white"
                    >
                        더 많은 바다 이야기
                        <ArrowUpRight size={17} />
                    </a>
                </div>

            </div>
        </section>
    );
}

export default CommunityPreview;