// 화면 검증 전용 예시 관측값. 실제 관측/예보로 사용하지 않는다.
export function demoObservations(beach) {
    const latest = beach.latest;
    if (!latest?.observedAt) return [];
    const offsets = [0, 1, 2, 3, 4, 5];
    const round = n => Math.round(n * 10) / 10;
    const shift = (n, delta) => n == null ? null : round(n + delta);
    return offsets.map((offset, i) => ({
        ...latest,
        id: `demo-${beach.id}-${i}`,
        beachId: beach.id,
        observedAt: new Date(Date.parse(`${latest.observedAt.slice(0, 19)}+09:00`) - offset * 7200000 + 32400000).toISOString().slice(0, 19),
        waveHeight: shift(latest.waveHeight, [0, .1, -.1, .2, .1, -.2][i]),
        windSpeed: shift(latest.windSpeed, [0, .3, -.2, .5, .2, -.4][i]),
        waterTemp: shift(latest.waterTemp, [0, -.1, -.2, -.3, -.2, -.4][i]),
        tideLevel: shift(latest.tideLevel, [0, -6, -12, -8, 3, 7][i]),
        source: "DEMO"
    }));
}
