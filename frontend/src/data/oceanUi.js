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
