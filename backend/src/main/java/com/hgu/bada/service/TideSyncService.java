package com.hgu.bada.service;

import com.hgu.bada.client.KhoaTideClient;
import com.hgu.bada.client.KhoaTideClient.TideRow;
import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.SyncResultResponse;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.SeaObservation;
import com.hgu.bada.entity.Source;
import com.hgu.bada.repository.BeachRepository;
import com.hgu.bada.repository.SeaObservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// 조위관측소 관측값을 받아 sea_observation에 저장 (source = KHOA_TIDE)
@Service
@RequiredArgsConstructor
public class TideSyncService {

    private static final ZoneId KST = ZoneId.of("Asia/Seoul"); // Render 서버 시간은 UTC라 날짜는 한국 기준으로 계산
    static final int MAX_BACKFILL_DAYS = 7;

    private final KhoaTideClient tideClient;
    private final BeachRepository beachRepository;
    private final SeaObservationRepository observationRepository;

    public LocalDate today() {
        return LocalDate.now(KST);
    }

    // date 하루치를 관측소별로 한 번씩 받아, 그 관측소에 연결된 해변마다 저장한다. 이미 있는 시각은 건너뛴다
    @Transactional
    public SyncResultResponse sync(LocalDate date) {
        if (!tideClient.isConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "PUBLIC_DATA_KEY_MISSING",
                    "공공데이터 인증키(DATA_GO_KR_KEY)가 설정되지 않았습니다.");
        }
        if (date.isAfter(today())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_DATE", "미래 날짜는 수집할 수 없습니다. date=" + date);
        }

        Map<String, List<Beach>> beachesByStation = beachRepository.findAll().stream()
                .filter(b -> b.getTideStationCode() != null && !b.getTideStationCode().isBlank())
                .collect(Collectors.groupingBy(Beach::getTideStationCode));

        int fetched = 0;
        int saved = 0;
        for (Map.Entry<String, List<Beach>> entry : beachesByStation.entrySet()) {
            List<TideRow> rows = tideClient.fetch(entry.getKey(), date);
            fetched += rows.size();
            for (Beach beach : entry.getValue()) {
                var existing = new HashSet<>(observationRepository.findObservedAts(
                        beach.getId(), Source.KHOA_TIDE, date.atStartOfDay(), date.plusDays(1).atStartOfDay()));
                for (TideRow row : rows) {
                    if (existing.contains(row.observedAt())) {
                        continue;
                    }
                    observationRepository.save(new SeaObservation(beach, row.observedAt(),
                            row.waterTemp(), row.tideLevel(), null, row.windSpeed(), Source.KHOA_TIDE));
                    saved++;
                }
            }
        }
        return new SyncResultResponse(date, beachesByStation.size(), fetched, saved);
    }

    // 마지막으로 저장된 날짜부터 오늘까지 (최대 7일). 서버가 꺼져 있던 동안 빠진 날짜를 채우는 데 쓴다
    @Transactional(readOnly = true)
    public List<LocalDate> datesToSync() {
        LocalDate today = today();
        LocalDate oldest = today.minusDays(MAX_BACKFILL_DAYS - 1);
        LocalDate from = observationRepository.findTopBySourceOrderByObservedAtDesc(Source.KHOA_TIDE)
                .map(o -> o.getObservedAt().toLocalDate())
                .filter(d -> d.isAfter(oldest))
                .orElse(oldest);
        return from.datesUntil(today.plusDays(1)).toList();
    }
}
