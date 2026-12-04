package com.hgu.bada.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.hgu.bada.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

// 국립해양조사원 조위관측소 최신 관측데이터 (data.go.kr 15155508)
// GET /1192136/dtRecent/GetDTRecentApiService?serviceKey=&obsCode=DT_0091&reqDate=20261204&min=30&type=json
@Component
public class KhoaTideClient {

    private static final DateTimeFormatter REQ_DATE = DateTimeFormatter.BASIC_ISO_DATE;              // 20261204
    private static final DateTimeFormatter OBS_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"); // 2026-12-04 19:30 (KST)

    private final RestClient restClient;
    private final String serviceKey;

    public KhoaTideClient(RestClient.Builder builder,
                          @Value("${app.public-data.base-url}") String baseUrl,
                          @Value("${app.public-data.service-key}") String serviceKey) {
        this.restClient = builder.baseUrl(baseUrl).build();
        this.serviceKey = serviceKey;
    }

    // 인증키(DATA_GO_KR_KEY)가 없으면 수집하지 않는다
    public boolean isConfigured() {
        return serviceKey != null && !serviceKey.isBlank();
    }

    // 관측소 하루치 관측값 (30분 간격, 최신순, 최대 48건)
    public List<TideRow> fetch(String obsCode, LocalDate date) {
        JsonNode root;
        try {
            root = restClient.get()
                    // 인증키는 {템플릿 변수}로 넘겨야 +, /, = 가 정확히 인코딩된다
                    .uri(b -> b.path("/1192136/dtRecent/GetDTRecentApiService")
                            .queryParam("serviceKey", "{serviceKey}")
                            .queryParam("obsCode", "{obsCode}")
                            .queryParam("reqDate", "{reqDate}")
                            .queryParam("min", 30)
                            .queryParam("numOfRows", 300)
                            .queryParam("type", "json")
                            .build(serviceKey, obsCode, date.format(REQ_DATE)))
                    .retrieve()
                    .body(JsonNode.class);
        } catch (RestClientException e) {
            // 예외 메시지에는 인증키가 들어간 URL이 있으므로 원인을 그대로 전달하지 않는다
            throw upstreamError("조위관측소 API 호출에 실패했습니다. obsCode=" + obsCode);
        }
        if (root == null) {
            throw upstreamError("조위관측소 API 응답이 비어 있습니다. obsCode=" + obsCode);
        }

        String resultCode = root.path("header").path("resultCode").asText();
        if (!"00".equals(resultCode)) {
            throw upstreamError("조위관측소 API 오류: " + root.path("header").path("resultMsg").asText()
                    + " (obsCode=" + obsCode + ")");
        }

        // 결과가 1건이면 배열이 아니라 객체로 올 수 있다
        JsonNode items = root.path("body").path("items").path("item");
        List<TideRow> rows = new ArrayList<>();
        if (items.isArray()) {
            items.forEach(item -> rows.add(toRow(item)));
        } else if (items.isObject()) {
            rows.add(toRow(items));
        }
        return rows;
    }

    private static TideRow toRow(JsonNode item) {
        return new TideRow(
                LocalDateTime.parse(item.path("obsrvnDt").asText(), OBS_TIME),
                decimal(item, "wtem", 1),          // 수온 ℃, 소수 1자리
                integer(item, "bscTdlvHgt"),        // 조위 cm, 정수
                decimal(item, "wspd", 1));         // 풍속 m/s, 소수 1자리
    }

    private static BigDecimal decimal(JsonNode item, String field, int scale) {
        JsonNode v = item.get(field);
        if (v == null || v.isNull() || v.asText().isBlank()) return null;
        return new BigDecimal(v.asText()).setScale(scale, RoundingMode.HALF_UP);
    }

    private static Integer integer(JsonNode item, String field) {
        BigDecimal v = decimal(item, field, 0);
        return v == null ? null : v.intValueExact();
    }

    private static ApiException upstreamError(String message) {
        return new ApiException(HttpStatus.BAD_GATEWAY, "PUBLIC_DATA_ERROR", message);
    }

    // 관측 1건. 파고는 이 API에 없다
    public record TideRow(LocalDateTime observedAt, BigDecimal waterTemp, Integer tideLevel, BigDecimal windSpeed) {
    }
}
