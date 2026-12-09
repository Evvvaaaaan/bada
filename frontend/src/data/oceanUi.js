export const metrics = [
    { key: "waveHeight", label: "파고", unit: "m", en: "WAVE HEIGHT" },
    { key: "windSpeed", label: "풍속", unit: "m/s", en: "WIND SPEED" },
    { key: "waterTemp", label: "수온", unit: "°C", en: "WATER TEMP" },
    { key: "tideLevel", label: "조위", unit: "cm", en: "TIDE LEVEL" }
];
const images = { 영일대해수욕장: "yeongildae.jpg", 월포해수욕장: "wolpo.jpg", 구룡포해수욕장: "guryongpo.jpg", 도구해수욕장: "dogu.jpg" };
export const beachImage = beach => `/images/${images[beach.name.replace(/\s/g, "")] || "ocean-hero.jpg"}`;
export const regionName = region => ({ BUK: "북구", NAM: "남구" }[region] || region);
export const valueText = (row, metric) => row?.[metric.key] == null ? "—" : `${row[metric.key]}${metric.unit}`;
export const sourceLabel = source => ({ MANUAL: "직접 입력", KHOA_TIDE: "국립해양조사원 조위관측소", KMA_BUOY: "기상청 부이" }[source] || source);
export const timeText = value => value ? value.replace("T", " ").slice(0, 16) : "관측 기록 없음";
export function fallbackImage(event) {
    if (!event.currentTarget.src.endsWith("/images/ocean-hero.jpg")) event.currentTarget.src = "/images/ocean-hero.jpg";
}

// 큰 영문 제목용 해변 이름
const romanNames = { 영일대해수욕장: "Yeongildae", 월포해수욕장: "Wolpo", 칠포해수욕장: "Chilpo", 구룡포해수욕장: "Guryongpo", 도구해수욕장: "Dogu" };
export const shortName = beach => beach.name.replace(/\s*해수욕장$/, "");
export const romanName = beach => romanNames[beach.name.replace(/\s/g, "")] || shortName(beach);

// 국립해양조사원 포항 조위관측소 (DT_0091) 위치
export const STATION = { code: "DT_0091", name: "포항 조위관측소", latitude: 36.05177, longitude: 129.37627 };

// 36.055 -> 36° 03′ 18″ N
function dms(value, pos, neg) {
    const v = Math.abs(Number(value));
    let d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60);
    if (s === 60) { s = 0; m += 1; }
    if (m === 60) { m = 0; d += 1; }
    const pad = n => String(n).padStart(2, "0");
    return `${d}° ${pad(m)}′ ${pad(s)}″ ${Number(value) >= 0 ? pos : neg}`;
}
export const coordText = point => point?.latitude == null || point?.longitude == null
    ? null : `${dms(point.latitude, "N", "S")}, ${dms(point.longitude, "E", "W")}`;

// 숫자 표시: 값이 없으면 —, 소수 자릿수 고정 (14 -> 14.0)
export const num = (value, digits = 1) => value == null ? "—" : Number(value).toFixed(digits);
export const clockText = value => value ? value.slice(11, 16) : "—";
export const dateLabel = value => value
    ? `${Number(value.slice(5, 7))}월 ${Number(value.slice(8, 10))}일 ${value.slice(11, 16)}` : "관측 기록 없음";
