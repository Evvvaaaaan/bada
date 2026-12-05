package com.hgu.bada.dto;

import java.time.LocalDate;

// 공공데이터 수집 결과: 어느 날짜를, 관측소 몇 곳에서, 몇 건 받아, 몇 건 새로 저장했는지
public record SyncResultResponse(LocalDate date, int stations, int fetched, int saved) {
}
