import BeachPhotoManager from "../components/BeachPhotoManager";
import { useEffect, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { api } from "../api/client";

// 관리자 회원 관리: 회원 목록(가입 방식·마지막 로그인·횟수)과 로그인 내역
const providerStyle = {
    GOOGLE: ["Google", "border border-ink/20 bg-white text-ink"],
    KAKAO: ["카카오", "bg-[#fee500] text-[#191600]"],
    LOCAL: ["관리자 계정", "bg-ink text-white"],
};
const sorts = [["lastLoginAt,desc", "마지막 로그인순"], ["loginCount,desc", "로그인 많은순"], ["createdAt,desc", "가입순"]];
const th = "border-b border-ink/20 py-3 pr-6 text-left font-display text-[11px] font-normal tracking-[0.18em] text-muted uppercase";
const td = "border-b border-hair py-3.5 pr-6";
const dt = value => value ? value.replace("T", " ").slice(0, 16) : "—";

function Provider({ value }) {
    const [label, cls] = providerStyle[value] ?? [value, "bg-hair"];
    return <span className={`inline-block px-2 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

function Pager({ data, onPage }) {
    if (!data || data.totalPages <= 1) return null;
    const btn = "border border-ink/20 px-3 py-1.5 text-sm disabled:opacity-35";
    return (
        <div className="mt-4 flex items-center justify-end gap-3 text-sm text-muted">
            <button className={btn} disabled={data.page === 0} onClick={() => onPage(data.page - 1)}>이전</button>
            <span className="tabular-nums">{data.page + 1} / {data.totalPages}</span>
            <button className={btn} disabled={data.page + 1 >= data.totalPages} onClick={() => onPage(data.page + 1)}>다음</button>
        </div>
    );
}

// 요청 결과를 { data, error }로 담는다. alive는 이전 요청이 늦게 도착해 덮어쓰지 않게 한다
function track(promise, setState) {
    let alive = true;
    promise
        .then(data => { if (alive) setState({ data, error: "" }); })
        .catch(e => { if (alive) setState({ data: null, error: e.message }); });
    return () => { alive = false; };
}

function AdminTables() {
    const [sort, setSort] = useState(sorts[0][0]);
    const [memberPage, setMemberPage] = useState(0);
    const [historyPage, setHistoryPage] = useState(0);
    const [filter, setFilter] = useState(null);   // { id, nickname } — 이 회원의 내역만

    const [members, setMembers] = useState({ data: null, error: "" });
    const [history, setHistory] = useState({ data: null, error: "" });
    const filterId = filter?.id;

    // 페이지·정렬·필터가 바뀔 때마다 다시 불러온다
    useEffect(() => track(api.adminMembers(memberPage, sort), setMembers), [memberPage, sort]);
    useEffect(() => track(api.adminLoginHistory(historyPage, filterId), setHistory), [historyPage, filterId]);
    const showHistoryOf = m => { setFilter({ id: m.id, nickname: m.nickname }); setHistoryPage(0); };

    return (
        <>
            <dl className="mt-12 grid grid-cols-2 border-t border-l border-hair md:grid-cols-3">
                {[
                    ["Members", "전체 회원", members.data ? `${members.data.totalElements}명` : "—"],
                    ["Logins", "로그인 기록", history.data && !filter ? `${history.data.totalElements}회` : filter ? "필터 적용 중" : "—"],
                    ["Last", "가장 최근 로그인", history.data?.content[0] ? dt(history.data.content[0].loggedInAt) : "—"],
                ].map(([en, ko, value]) => (
                    <div key={en} className="border-r border-b border-hair p-5">
                        <dt className="text-sm text-muted"><span className="block font-display text-[11px] tracking-[0.2em] uppercase">{en}</span>{ko}</dt>
                        <dd className="mt-4 font-serif text-[28px] leading-none font-light tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>

            <section className="mt-16">
                <div className="flex flex-col justify-between gap-4 border-b border-hair pb-3 sm:flex-row sm:items-end">
                    <h2 className="font-serif text-[30px] font-light">회원 목록</h2>
                    <label className="flex items-center gap-2 text-sm text-muted">정렬
                        <select value={sort} onChange={e => { setSort(e.target.value); setMemberPage(0); }}
                                className="border border-ink/20 bg-white px-2 py-1.5 text-ink">
                            {sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                    </label>
                </div>
                {members.error ? <p className="py-8 text-sm text-[#c0392b]">{members.error}</p> : !members.data ? <p className="py-8 text-sm text-muted">불러오는 중…</p> : (
                    <div className="overflow-x-auto" data-lenis-prevent>
                        <table className="mt-2 w-full border-collapse text-sm whitespace-nowrap tabular-nums">
                            <thead><tr>{["가입 방식", "닉네임", "이메일", "권한", "가입일", "마지막 로그인", "로그인 횟수", ""].map(h => <th key={h} className={th} scope="col">{h}</th>)}</tr></thead>
                            <tbody>
                                {members.data.content.map(m => (
                                    <tr key={m.id} className={filter?.id === m.id ? "bg-buoy/8" : ""}>
                                        <td className={td}><Provider value={m.provider} /></td>
                                        <td className={td}>{m.nickname}</td>
                                        <td className={`${td} text-muted`}>{m.email ?? "—"}</td>
                                        <td className={td}>{m.role === "ADMIN" ? "관리자" : "회원"}</td>
                                        <td className={td}>{dt(m.createdAt)}</td>
                                        <td className={td}>{dt(m.lastLoginAt)}</td>
                                        <td className={`${td} font-serif text-lg`}>{m.loginCount}</td>
                                        <td className={td}>
                                            <button className="border-b border-ink/40 text-sm hover:border-buoy" onClick={() => showHistoryOf(m)}>내역 보기</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pager data={members.data} onPage={setMemberPage} />
            </section>

            <section className="mt-16">
                <div className="flex flex-col justify-between gap-4 border-b border-hair pb-3 sm:flex-row sm:items-end">
                    <h2 className="font-serif text-[30px] font-light">로그인 내역</h2>
                    {filter && (
                        <button className="inline-flex items-center gap-1.5 bg-ink px-3 py-1.5 text-sm text-white" onClick={() => { setFilter(null); setHistoryPage(0); }}>
                            {filter.nickname}님의 내역만 보는 중 <X size={14} /><span className="sr-only">필터 해제</span>
                        </button>
                    )}
                </div>
                {history.error ? <p className="py-8 text-sm text-[#c0392b]">{history.error}</p> : !history.data ? <p className="py-8 text-sm text-muted">불러오는 중…</p> : history.data.content.length === 0 ? <p className="py-8 text-sm text-muted">로그인 기록이 없습니다.</p> : (
                    <div className="overflow-x-auto" data-lenis-prevent>
                        <table className="mt-2 w-full border-collapse text-sm whitespace-nowrap tabular-nums">
                            <thead><tr>{["로그인 시각", "회원", "이메일", "로그인 방식"].map(h => <th key={h} className={th} scope="col">{h}</th>)}</tr></thead>
                            <tbody>
                                {history.data.content.map(h => (
                                    <tr key={h.id}>
                                        <td className={td}>{dt(h.loggedInAt)}</td>
                                        <td className={td}>{h.nickname}</td>
                                        <td className={`${td} text-muted`}>{h.email ?? "—"}</td>
                                        <td className={td}><Provider value={h.provider} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pager data={history.data} onPage={setHistoryPage} />
            </section>
        </>
    );
}

export default function Admin({ user, checking }) {
    const isAdmin = user?.role === "ADMIN";

    return (
        <main className="min-h-svh bg-paper px-4 pt-5 pb-24 text-ink sm:px-6">
            <a href="#home" className="inline-flex items-center gap-1.5 rounded-[3px] bg-ink/[0.06] px-3.5 py-2 text-[13px] transition hover:bg-ink/12">
                <ArrowLeft size={15} /> 홈으로
            </a>
            <div className="mx-auto mt-12 max-w-[1400px]">
                <p className="font-script text-xl italic text-muted">Members</p>
                <h1 className="mt-1 font-serif text-[44px] leading-none font-light sm:text-[60px]">회원 관리</h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
                    누가 어떤 방식(Google·카카오·관리자 계정)으로 언제 로그인했는지 확인합니다. 관리자만 볼 수 있습니다.
                    IP 주소 같은 접속 정보는 저장하지 않습니다.
                </p>

                {checking ? (
                    <p className="mt-12 text-sm text-muted">로그인 정보를 확인하는 중…</p>
                ) : isAdmin ? (
                    <>
                        <AdminTables />
                        <BeachPhotoManager />
                    </>
                ) : (
                    <p className="mt-12 text-sm text-muted">
                        관리자만 볼 수 있는 페이지입니다.{" "}
                        <a href="#login" className="border-b border-ink/40 text-ink hover:border-buoy">관리자 로그인</a>
                    </p>
                )}
            </div>
        </main>
    );
}
