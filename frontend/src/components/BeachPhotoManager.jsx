import { useEffect, useState } from "react";
import { Upload, Trash2, ImagePlus } from "lucide-react";
import { api } from "../api/client";

export default function BeachPhotoManager() {
    const [beaches, setBeaches] = useState([]);
    const [beachId, setBeachId] = useState("");
    const [photos, setPhotos] = useState([]);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [revision, setRevision] = useState(0);

    // 해변 목록 불러오기
    useEffect(() => {
        let alive = true;

        api.beaches()
            .then(data => {
                if (!alive) return;
                setBeaches(data);
                if (data.length > 0) {
                    setBeachId(String(data[0].id));
                }
            })
            .catch(e => {
                if (alive) setError(e.message);
            });

        return () => { alive = false; };
    }, []);

    // 선택한 해변의 사진 조회
    useEffect(() => {
        if (!beachId) return;

        let alive = true;

        api.beachPhotos(beachId)
            .then(data => {
                if (alive) setPhotos(data);
            })
            .catch(e => {
                if (alive) setError(e.message);
            });

        return () => { alive = false; };
    }, [beachId, revision]);

    // 이미지 미리보기 URL 정리
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    function selectFile(event) {
        const selected = event.target.files?.[0];

        setError("");
        setMessage("");
        setFile(null);
        setPreview("");

        if (!selected) return;

        const allowed = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowed.includes(selected.type)) {
            setError("JPG, PNG, WEBP 사진만 선택할 수 있습니다.");
            event.target.value = "";
            return;
        }

        if (selected.size > 5 * 1024 * 1024) {
            setError("사진은 5MB 이하여야 합니다.");
            event.target.value = "";
            return;
        }

        setFile(selected);
        setPreview(URL.createObjectURL(selected));
    }

    async function uploadPhoto(event) {
        event.preventDefault();

        if (!beachId || !file || busy) return;

        const form = event.currentTarget;

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await api.uploadBeachPhoto(beachId, file);

            setMessage("사진이 등록되었습니다.");
            setFile(null);
            setPreview("");
            form.reset();
            setRevision(value => value + 1);
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    async function deletePhoto(photoId) {
        if (busy || !window.confirm("사진을 삭제하시겠습니까?")) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await api.deleteBeachPhoto(beachId, photoId);
            setRevision(value => value + 1);
            setMessage("사진이 삭제되었습니다.");
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="mt-16 border-t border-hair pt-12">
            <p className="font-script text-xl italic text-muted">
                Beach Gallery
            </p>

            <h2 className="mt-2 font-serif text-[36px] font-light">
                해변 사진 관리
            </h2>

            <p className="mt-3 text-sm text-muted">
                해변에 표시할 사진을 등록하고 관리합니다.
            </p>

            <div className="mt-8">
                <label className="text-sm text-muted">
                    해변 선택
                </label>

                <select
                    value={beachId}
                    disabled={busy}
                    onChange={e => {
                        setBeachId(e.target.value);
                        setPhotos([]);
                        setError("");
                        setMessage("");
                    }}
                    className="mt-2 block w-full max-w-md border
                    border-hair bg-white p-3 text-ink"
                >
                    {beaches.map(beach => (
                        <option key={beach.id} value={beach.id}>
                            {beach.name}
                        </option>
                    ))}
                </select>
            </div>

            <form onSubmit={uploadPhoto} className="mt-6">
                <div className="border border-dashed border-hair p-8">
                    <div className="flex flex-col items-center gap-3">
                        {preview ? (
                            <img
                                src={preview}
                                alt="업로드 미리보기"
                                className="max-h-72 object-contain"
                            />
                        ) : (
                            <ImagePlus size={42} strokeWidth={1.2} />
                        )}

                        <p className="text-sm text-muted">
                            JPG, PNG, WEBP · 최대 5MB
                        </p>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={busy}
                            onChange={selectFile}
                            className="max-w-full text-sm"
                        />

                        {file && (
                            <p className="text-sm">{file.name}</p>
                        )}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={!file || !beachId || busy}
                    className="mt-4 inline-flex items-center gap-2
                    bg-ink px-6 py-3 text-sm text-white
                    disabled:opacity-40"
                >
                    <Upload size={16} />
                    {busy ? "처리 중..." : "사진 업로드"}
                </button>
            </form>

            {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                    {error}
                </p>
            )}

            {message && (
                <p role="status" className="mt-4 text-sm text-green-700">
                    {message}
                </p>
            )}

            <h3 className="mt-12 border-b border-hair pb-4
                font-serif text-2xl">
                등록된 사진 ({photos.length})
            </h3>

            {photos.length === 0 ? (
                <p className="py-8 text-sm text-muted">
                    등록된 사진이 없습니다.
                </p>
            ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2
                    lg:grid-cols-3">
                    {photos.map(photo => (
                        <article
                            key={photo.id}
                            className="overflow-hidden border border-hair"
                        >
                            <img
                                src={api.beachPhotoUrl(beachId, photo.id)}
                                alt={photo.fileName}
                                loading="lazy"
                                className="aspect-[4/3] w-full object-cover"
                            />

                            <div className="flex items-center
                                justify-between gap-3 p-4">
                                <span className="truncate text-sm">
                                    {photo.fileName}
                                </span>

                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => deletePhoto(photo.id)}
                                    className="shrink-0 text-red-600
                                    disabled:opacity-40"
                                    aria-label="사진 삭제"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}