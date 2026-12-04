const BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/$/, "");

async function request(path, options = {}) {
    const response = await fetch(
        `${BASE_URL}${path}`,
        options
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        throw new Error(
            error.message || `API 요청 실패 (${response.status})`
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// 해변 목록 조회
export function getBeaches() {
    return request("/api/beaches");
}

// 즐겨찾기 목록 조회
export function getFavorites() {
    return request("/api/favorites");
}

// 즐겨찾기 등록
export function addFavorite(beachId) {
    return request("/api/favorites", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ beachId })
    });
}

// 즐겨찾기 삭제
export function deleteFavorite(id) {
    return request(`/api/favorites/${id}`, {
        method: "DELETE"
    });
}