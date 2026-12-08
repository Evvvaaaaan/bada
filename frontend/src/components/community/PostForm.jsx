import { useEffect, useState, useRef } from "react";
import { X, ImagePlus, Trash2, Check, Images } from "lucide-react";
import { api } from "../../api/client";

// 새로 첨부한 사진 미리보기
function PhotoPreview({ file, onRemove, disabled }) {
    const imageRef = useRef(null);

    useEffect(() => {
        const previewUrl = URL.createObjectURL(file);
        const image = imageRef.current;

        if (image) {
            image.src = previewUrl;
        }

        return () => {
            URL.revokeObjectURL(previewUrl);
        };
    }, [file]);

    return (
        <div className="relative">
            <img
                ref={imageRef}
                alt={file.name}
                className="aspect-square w-full object-cover"
            />

            <button
                type="button"
                disabled={disabled}
                onClick={onRemove}
                aria-label="첨부 사진 제거"
                className="absolute right-2 top-2 rounded-full bg-white p-1.5"
            >
                <X size={16} />
            </button>
        </div>
    );
}

function PostForm({
    beaches,
    post = null,
    selectedBeachId = "",
    onClose,
    onSuccess,
}) {
    const [beachId, setBeachId] = useState(
        String(post?.beachId || selectedBeachId || ""),
    );

    const [content, setContent] = useState(post?.content || "");

    const [files, setFiles] = useState([]);
    // 해변 제공 사진 선택
    const [beachPhotos, setBeachPhotos] = useState([]);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoMode, setPhotoMode] = useState("upload");
    const [beachPhotoLoading, setBeachPhotoLoading] = useState(false);
    const [beachPhotoError, setBeachPhotoError] = useState("");

    const [media, setMedia] = useState([]);
    const [savedId, setSavedId] = useState(post?.id || null);
    const [saving, setSaving] = useState(false);
    const [mediaLoading, setMediaLoading] = useState(!!post);
    const [error, setError] = useState("");

    const editing = !!post;

    // 사진 첨부 방식 변경
    const changePhotoMode = async (mode) => {
        setPhotoMode(mode);
        setSelectedPhoto(null);
        setBeachPhotoError("");

        if (mode !== "beach" || !beachId) return;

        setBeachPhotos([]);
        setBeachPhotoLoading(true);

        try {
            const photos = await api.beachPhotos(beachId);
            setBeachPhotos(photos);
        } catch {
            setBeachPhotoError("해변 사진을 불러오지 못했습니다.");
        } finally {
            setBeachPhotoLoading(false);
        }
    };

    // 해변 변경
    const changeBeach = (value) => {
        setBeachId(value);
        setSelectedPhoto(null);
        setBeachPhotos([]);
        setPhotoMode("upload");
        setBeachPhotoError("");
    };

    // 사진 첨부 여부
    const hasPhoto =
        media.length > 0 || files.length > 0 || selectedPhoto !== null;

    // 수정할 게시물의 기존 사진 조회
    useEffect(() => {
        if (!post) return;

        let active = true;

        api.postMedia(post.id)
            .then((data) => {
                if (active) setMedia(data);
            })
            .catch((e) => {
                if (active) setError(e.message);
            })
            .finally(() => {
                if (active) setMediaLoading(false);
            });

        return () => {
            active = false;
        };
    }, [post]);

    // 사진 선택 및 검증
    const handleFiles = (e) => {
        const selected = Array.from(e.target.files);
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        setError("");

        for (const file of selected) {
            if (!allowedTypes.includes(file.type)) {
                setError("JPG, PNG, WEBP 사진만 첨부할 수 있습니다.");
                e.target.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError("사진 한 장의 크기는 5MB 이하여야 합니다.");
                e.target.value = "";
                return;
            }

            if (file.size === 0) {
                setError("빈 파일은 첨부할 수 없습니다.");
                e.target.value = "";
                return;
            }
        }

        setFiles((prev) => [...prev, ...selected]);

        e.target.value = "";
    };

    // 아직 업로드하지 않은 사진 제거
    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    // 이미 등록된 사진 삭제
    const removeMedia = async (mediaId) => {
        if (saving) return;
        if (media.length <= 1) {
            setError(
                "게시물에는 사진이 최소 1장 있어야 합니다. 새 사진을 먼저 등록해주세요."
            );
            return;
        }
        if (!window.confirm("등록된 사진을 즉시 삭제하시겠습니까?")) return;

        setSaving(true);
        setError("");

        try {
            await api.deletePostMedia(savedId, mediaId);

            setMedia((prev) => prev.filter((photo) => photo.id !== mediaId));
        } catch (e) {
            setError(e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (saving || beachPhotoLoading) return;

        if (!beachId) {
            setError("해변을 선택해주세요.");
            return;
        }

        if (!content.trim()) {
            setError("게시물 내용을 입력해주세요.");
            return;
        }

        if (!hasPhoto) {
            setError(
                "사진을 직접 첨부하거나 해변 사진을 선택해주세요."
            );
            return;
        }

        setSaving(true);
        setError("");

        let postId = savedId;
        let createdNow = false;
        let uploadedCount = 0;

        try {
            const uploadFiles = [...files];

            // 직접 첨부한 사진과 기존 사진이 없는 경우
            // 선택한 해변 사진을 파일로 변환한다.
            if (
                selectedPhoto &&
                files.length === 0 &&
                media.length === 0
            ) {
                const response = await fetch(
                    api.beachPhotoUrl(
                        beachId,
                        selectedPhoto.id
                    )
                );

                if (!response.ok) {
                    throw new Error(
                        "선택한 해변 사진을 가져오지 못했습니다."
                    );
                }

                const blob = await response.blob();

                const extensions = {
                    "image/jpeg": "jpg",
                    "image/png": "png",
                    "image/webp": "webp"
                };

                const extension = extensions[blob.type];

                if (!extension) {
                    throw new Error(
                        "지원하지 않는 사진 형식입니다."
                    );
                }

                if (
                    blob.size === 0 ||
                    blob.size > 5 * 1024 * 1024
                ) {
                    throw new Error(
                        "사진 크기가 올바르지 않습니다."
                    );
                }

                const beachFile = new File(
                    [blob],
                    `beach-provided-${beachId}-${selectedPhoto.id}.${extension}`,
                    { type: blob.type }
                );

                uploadFiles.push(beachFile);
            }

            // 게시물 등록 또는 수정
            if (postId) {
                await api.updatePost(
                    postId,
                    Number(beachId),
                    content.trim()
                );
            } else {
                const created = await api.createPost(
                    Number(beachId),
                    content.trim()
                );

                postId = created.id;
                createdNow = true;
                setSavedId(postId);
            }

            // 기존 사진 업로드 API 재사용
            for (const file of uploadFiles) {
                const uploaded = await api.uploadPostMedia(
                    postId,
                    file
                );

                uploadedCount += 1;

                setMedia(prev => [...prev, uploaded]);

                setFiles(prev =>
                    prev.filter(item => item !== file)
                );

                if (file.name.startsWith("beach-provided-")) {
                    setSelectedPhoto(null);
                }
            }

            onSuccess();

        } catch (e) {

            // 새 게시물 등록 후 사진 업로드가 모두 실패하면
            // 사진 없는 게시물이 남지 않도록 삭제를 시도한다.
            if (createdNow && uploadedCount === 0 && postId) {
                try {
                    await api.deletePost(postId);
                    setSavedId(null);
                    setError(e.message);
                } catch {
                    setError(
                        "사진 업로드에 실패했습니다. 게시물이 남아 있을 수 있으니 사진을 다시 등록해주세요."
                    );
                }
            } else {
                setError(
                    postId
                        ? `남은 사진 또는 수정 내용을 다시 저장할 수 있습니다. ${e.message}`
                        : e.message
                );
            }

        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="post-form-title"
                data-lenis-prevent
                className="max-h-[90vh] w-full max-w-xl overflow-y-auto bg-paper p-6 text-ink shadow-2xl sm:p-8"
            >
                {/* 제목 */}
                <div className="flex items-start justify-between border-b border-hair pb-6">
                    <div>
                        <p className="mb-2 text-xs tracking-[0.2em] text-muted">
                            SHARE YOUR OCEAN MOMENT
                        </p>

                        <h2
                            id="post-form-title"
                            className="font-serif text-3xl font-light"
                        >
                            {editing
                                ? "바다 이야기 수정."
                                : "바다 이야기 남기기."}
                        </h2>
                    </div>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* 해변 선택 */}
                <div className="mt-6">
                    <label className="mb-2 block text-sm font-medium">
                        해변 선택
                    </label>

                    <select
                        required
                        value={beachId}
                        disabled={!!savedId || saving || beachPhotoLoading}
                        onChange={(e) => changeBeach(e.target.value)}
                        className="w-full border border-hair bg-white p-3 text-sm disabled:opacity-60"
                    >
                        <option value="">해변을 선택하세요.</option>

                        {beaches.map((beach) => (
                            <option key={beach.id} value={beach.id}>
                                {beach.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 게시물 내용 */}
                <div className="mt-6">
                    <label className="mb-2 block text-sm font-medium">
                        게시물 내용
                    </label>

                    <textarea
                        required
                        disabled={saving}
                        value={content}
                        maxLength={1000}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="오늘 만난 바다는 어땠나요?"
                        className="min-h-[140px] w-full resize-y border border-hair bg-white p-4 text-sm outline-none"
                    />

                    <p className="mt-2 text-right text-xs text-muted">
                        {content.length} / 1000
                    </p>
                </div>

                {/* 기존 사진 및 새 사진 */}
                <div className="mt-6">
                    <div className="mb-4 flex items-center justify-between">
                        <p className="text-sm font-medium">
                            첨부 사진
                            <span className="ml-2 text-xs text-buoy">필수</span>
                        </p>

                        <span className="text-xs text-muted">최소 1장</span>
                    </div>

                    {/* 사진 첨부 방식 선택 */}
                    <div className="mb-5 grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            disabled={saving || beachPhotoLoading}
                            onClick={() => changePhotoMode("upload")}
                            className={`flex items-center justify-center gap-2 border border-hair p-3 text-xs ${
                                photoMode === "upload"
                                    ? "bg-ink text-white"
                                    : "bg-white text-ink"
                            }`}
                        >
                            <ImagePlus size={17} />
                            직접 사진 첨부
                        </button>

                        <button
                            type="button"
                            disabled={saving || beachPhotoLoading || !beachId}
                            onClick={() => changePhotoMode("beach")}
                            className={`flex items-center justify-center gap-2 border border-hair p-3 text-xs disabled:opacity-40 ${
                                photoMode === "beach"
                                    ? "bg-ink text-white"
                                    : "bg-white text-ink"
                            }`}
                        >
                            <Images size={17} />
                            해변 사진 선택
                        </button>
                    </div>

                    {/* 해변 제공 사진 목록 */}
                    {photoMode === "beach" && (
                        <div className="mb-6 border border-hair bg-white p-4">
                            <p className="mb-3 text-xs text-muted">
                                해변에 등록된 사진 중 한 장을 선택하세요.
                            </p>

                            {beachPhotoLoading ? (
                                <p className="py-6 text-center text-xs">
                                    사진을 불러오는 중입니다.
                                </p>
                            ) : beachPhotoError ? (
                                <p
                                    role="alert"
                                    className="text-xs text-red-600"
                                >
                                    {beachPhotoError}
                                </p>
                            ) : beachPhotos.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted">
                                    등록된 해변 사진이 없습니다. 직접 사진을
                                    첨부해주세요.
                                </p>
                            ) : (
                                <div className="grid grid-cols-3 gap-2">
                                    {beachPhotos.map((photo) => (
                                        <button
                                            key={photo.id}
                                            type="button"
                                            disabled={saving}
                                            aria-label={`해변 사진 ${photo.id} 선택`}
                                            aria-pressed={
                                                selectedPhoto?.id === photo.id
                                            }
                                            onClick={() =>
                                                setSelectedPhoto(photo)
                                            }
                                            className={`relative overflow-hidden border-2 ${
                                                selectedPhoto?.id === photo.id
                                                    ? "border-buoy"
                                                    : "border-transparent"
                                            }`}
                                        >
                                            <img
                                                src={api.beachPhotoUrl(
                                                    beachId,
                                                    photo.id,
                                                )}
                                                alt="해변 제공 사진"
                                                className="aspect-square w-full object-cover"
                                            />

                                            {selectedPhoto?.id === photo.id && (
                                                <span className="absolute right-2 top-2 rounded-full bg-buoy p-1 text-white">
                                                    <Check size={16} />
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {selectedPhoto && (
                                <p className="mt-3 flex items-center gap-2 text-xs text-buoy">
                                    <Check size={15} />
                                    해변 제공 사진 1장 선택 완료
                                </p>
                            )}
                        </div>
                    )}
                    {mediaLoading && (
                        <p className="text-sm text-muted">
                            기존 사진을 불러오는 중입니다.
                        </p>
                    )}

                    <div className="grid grid-cols-3 gap-3">
                        {media.map((photo) => (
                            <div key={photo.id} className="relative">
                                <img
                                    src={api.postMediaUrl(savedId, photo.id)}
                                    alt={photo.fileName}
                                    className="aspect-square w-full object-cover"
                                />

                                <button
                                    type="button"
                                    disabled={saving}
                                    aria-label="등록된 사진 삭제"
                                    onClick={() => removeMedia(photo.id)}
                                    className="absolute right-2 top-2 rounded-full bg-white p-2"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))}

                        {files.map((file, index) => (
                            <PhotoPreview
                                key={`${file.name}-${file.lastModified}-${index}`}
                                file={file}
                                disabled={saving}
                                onRemove={() => removeFile(index)}
                            />
                        ))}

                        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-hair bg-white">
                            <ImagePlus size={26} />

                            <span className="text-xs">사진 추가</span>

                            <input
                                type="file"
                                multiple
                                disabled={saving}
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFiles}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <p className="mt-3 text-xs text-muted">
                        JPG, PNG, WEBP · 사진당 최대 5MB
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}

                {/* 하단 버튼 */}
                <div className="mt-8 flex justify-end gap-3 border-t border-hair bg-paper pt-6">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        className="border border-hair px-5 py-3 text-sm"
                    >
                        취소
                    </button>

                    <button
                        type="submit"
                        disabled={
                            saving ||
                            mediaLoading ||
                            beachPhotoLoading ||
                            !hasPhoto ||
                            !beachId ||
                            !content.trim()
                        }
                        className="bg-buoy px-6 py-3 text-sm text-white disabled:opacity-50"
                    >
                        {saving
                            ? "저장 중..."
                            : savedId
                              ? "수정 완료"
                              : "게시물 등록"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default PostForm;
