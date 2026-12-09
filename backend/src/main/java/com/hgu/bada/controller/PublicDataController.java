package com.hgu.bada.controller;

import com.hgu.bada.dto.SyncResultResponse;
import com.hgu.bada.service.TideSyncService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@Tag(name = "PublicData", description = "공공데이터(국립해양조사원) 수동 수집 - 관리자 전용")
@RestController
@RequestMapping("/api/admin/public-data")
@RequiredArgsConstructor
public class PublicDataController {

    private final TideSyncService tideSyncService;

    @Operation(summary = "조위관측소 관측값 수집",
            description = "date(yyyy-MM-dd) 하루치(30분 간격)를 받아 저장합니다. 비우면 오늘. 이미 저장된 시각은 건너뜁니다.")
    @PostMapping("/tide")
    public SyncResultResponse syncTide(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return tideSyncService.sync(date != null ? date : tideSyncService.today()); // 200
    }
}
