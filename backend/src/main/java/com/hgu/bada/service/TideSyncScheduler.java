package com.hgu.bada.service;

import com.hgu.bada.client.KhoaTideClient;
import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.SyncResultResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

// 조위관측소 관측값 자동 수집. TideSyncService를 다른 빈에서 불러야 @Transactional이 적용된다
@Slf4j
@Component
@RequiredArgsConstructor
public class TideSyncScheduler {

    private final TideSyncService tideSyncService;
    private final KhoaTideClient tideClient;

    // 서버가 켜질 때 한 번. Render 무료 서버는 요청이 없으면 잠들기 때문에, 깨어날 때 빠진 날짜를 채운다
    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        syncRecent();
    }

    // 30분마다 (매시 5분, 35분). 관측값이 올라오는 시간을 고려해 정각보다 5분 늦게 받는다
    @Scheduled(cron = "0 5/30 * * * *", zone = "Asia/Seoul")
    public void syncRecent() {
        if (!tideClient.isConfigured()) {
            log.warn("DATA_GO_KR_KEY가 없어 조위관측소 수집을 건너뜁니다.");
            return;
        }
        for (LocalDate date : tideSyncService.datesToSync()) {
            try {
                SyncResultResponse result = tideSyncService.sync(date);
                log.info("조위관측소 수집 date={} 관측소={} 받은 건수={} 새로 저장={}",
                        result.date(), result.stations(), result.fetched(), result.saved());
            } catch (ApiException e) {
                // 한 날짜가 실패해도 다음 수집 때 다시 시도된다
                log.warn("조위관측소 수집 실패 date={}: {}", date, e.getMessage());
            }
        }
    }
}
