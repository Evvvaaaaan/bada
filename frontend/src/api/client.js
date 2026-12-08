// 백엔드 REST API 호출. 주소는 VITE_API_BASE_URL(Vercel 환경변수)로 정한다
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");

const TOKEN_KEY = "bada.accessToken";

// 브라우저 저장소가 막혀 있어도(사생활 보호 모드 등) 화면이 깨지지 않게 try/catch로 감싼다
export const tokenStore = {
    get() { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
    set(token) { try { localStorage.setItem(TOKEN_KEY, token); } catch { /* 저장 실패 시 이번 탭에서만 로그인 */ } },
    clear() { try { localStorage.removeItem(TOKEN_KEY); } catch { /* 무시 */ } },
};

export class ApiError extends Error {
    constructor(status, code, message) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
    const headers = {};
    const isFormData = body instanceof FormData;

    if (body !== undefined && !isFormData) {
        headers["Content-Type"] = "application/json";
    }
    const token = tokenStore.get();
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body === undefined
                ? undefined
                : isFormData
                    ? body
                    : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(0, "NETWORK_ERROR", "서버에 연결할 수 없습니다.");
    }

    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        if (response.status === 401) tokenStore.clear();
        throw new ApiError(response.status, data?.code || "HTTP_ERROR", data?.message || `요청 실패 (${response.status})`);
    }
    return data;
}

export const api = {
    beaches: () => apiFetch("/api/beaches", { auth: false }),
    beach: id => apiFetch(`/api/beaches/${id}`, { auth: false }),
    observations: (beachId, size = 24) =>
        apiFetch(`/api/beaches/${beachId}/observations?size=${size}&sort=observedAt,desc`, { auth: false }),
    login: (username, password) => apiFetch("/api/auth/login", { method: "POST", body: { username, password }, auth: false }),
    me: () => apiFetch("/api/auth/me"),
    // 관리자 전용: 회원 목록, 로그인 내역
    adminMembers: (page = 0, sort = "lastLoginAt,desc") => apiFetch(`/api/admin/members?page=${page}&size=20&sort=${sort}`),
    adminLoginHistory: (page = 0, memberId) =>
        apiFetch(`/api/admin/login-history?page=${page}&size=20${memberId ? `&memberId=${memberId}` : ""}`),
    oauthUrl: provider => `${API_BASE_URL}/oauth2/authorization/${provider}`,
    // 해변 사진 목록 조회
    beachPhotos: beachId =>
        apiFetch(`/api/beaches/${beachId}/photos`, {
            auth: false
        }),

    // 관리자 사진 업로드
        uploadBeachPhoto: (beachId, file) => {
            const formData = new FormData();
            formData.append("file", file);

            return apiFetch(`/api/beaches/${beachId}/photos`, {
                method: "POST",
                body: formData
            });
        },

    // 관리자 사진 삭제
        deleteBeachPhoto: (beachId, photoId) =>
            apiFetch(`/api/beaches/${beachId}/photos/${photoId}`, {
                method: "DELETE"
            }),

    // 사진 보기 URL
        beachPhotoUrl: (beachId, photoId) =>
            `${API_BASE_URL}/api/beaches/${beachId}/photos/${photoId}`,

    // 원본 다운로드 URL
        beachPhotoDownloadUrl: (beachId, photoId) =>
            `${API_BASE_URL}/api/beaches/${beachId}/photos/${photoId}/download`,

    // 즐겨찾기 목록 조회
    favorites: () => apiFetch("/api/favorites"),

    // 즐겨찾기 등록
        addFavorite: beachId => apiFetch("/api/favorites", {
            method: "POST",
            body: { beachId },
        }),

    // 즐겨찾기 삭제
        removeFavorite: id => apiFetch(`/api/favorites/${id}`, {
            method: "DELETE",
        }),
    // SNS 게시물 목록 조회
    posts: (beachId, page = 0, size = 10) =>
        apiFetch(
            `/api/posts?page=${page}&size=${size}${beachId ? `&beachId=${beachId}` : ""}`,
            { auth: false }
        ),

    // 게시물 상세 조회
    post: id =>
        apiFetch(`/api/posts/${id}`, {
            auth: false
        }),

    // 게시물 등록
    createPost: (beachId, content) =>
        apiFetch("/api/posts", {
            method: "POST",
            body: { beachId, content }
        }),

    // 게시물 수정
    updatePost: (id, beachId, content) =>
        apiFetch(`/api/posts/${id}`, {
            method: "PUT",
            body: { beachId, content }
        }),

    // 게시물 삭제
    deletePost: id =>
        apiFetch(`/api/posts/${id}`, {
            method: "DELETE"
        }),

    // 게시물 사진 목록 조회
    postMedia: postId =>
        apiFetch(`/api/posts/${postId}/media`, {
            auth: false
        }),

    // 게시물 사진 업로드
    uploadPostMedia: (postId, file) => {
        const formData = new FormData();
        formData.append("file", file);

        return apiFetch(`/api/posts/${postId}/media`, {
            method: "POST",
            body: formData
        });
    },

    // 게시물 사진 보기
    postMediaUrl: (postId, mediaId) =>
        `${API_BASE_URL}/api/posts/${postId}/media/${mediaId}`,

    // 게시물 사진 다운로드
    postMediaDownloadUrl: (postId, mediaId) =>
        `${API_BASE_URL}/api/posts/${postId}/media/${mediaId}/download`,

    // 게시물 사진 삭제
    deletePostMedia: (postId, mediaId) =>
        apiFetch(`/api/posts/${postId}/media/${mediaId}`, {
            method: "DELETE"
        }),
    // SNS 좋아요 조회
    postLikes: postId =>
        apiFetch(`/api/posts/${postId}/likes`),

    // SNS 좋아요 등록
    addPostLike: postId =>
        apiFetch(`/api/posts/${postId}/likes`, {
            method: "POST"
        }),

    // SNS 좋아요 취소
    removePostLike: postId =>
        apiFetch(`/api/posts/${postId}/likes`, {
            method: "DELETE"
        }),
    // 댓글 목록 조회
    postComments: postId =>
        apiFetch(`/api/posts/${postId}/comments`, {
            auth: false
        }),

    // 댓글 및 대댓글 등록
    createComment: (postId, content, parentId = null) =>
        apiFetch(`/api/posts/${postId}/comments`, {
            method: "POST",
            body: { content, parentId }
        }),

    // 댓글 수정
    updateComment: (postId, commentId, content, parentId = null) =>
        apiFetch(`/api/posts/${postId}/comments/${commentId}`, {
            method: "PUT",
            body: { content, parentId }
        }),

    // 댓글 삭제
    deleteComment: (postId, commentId) =>
        apiFetch(`/api/posts/${postId}/comments/${commentId}`, {
            method: "DELETE"
        }),
};
