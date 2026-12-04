import { useEffect, useState } from "react";
import { api } from "../api/client";

// 해변 목록의 상세 정보(좌표·설명)를 한 번에 받아 { id: detail } 으로 돌려준다
export default function useBeachDetails(beaches) {
    const [details, setDetails] = useState({});
    const ids = beaches.map(b => b.id).join(",");

    useEffect(() => {
        if (!ids) return;
        let alive = true;
        Promise.all(ids.split(",").map(id => api.beach(id).catch(() => null)))
            .then(list => {
                if (alive) setDetails(Object.fromEntries(list.filter(Boolean).map(d => [d.id, d])));
            });
        return () => { alive = false; };
    }, [ids]);

    return details;
}
