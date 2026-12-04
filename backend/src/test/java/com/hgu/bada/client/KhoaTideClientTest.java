package com.hgu.bada.client;

import com.hgu.bada.client.KhoaTideClient.TideRow;
import com.hgu.bada.common.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class KhoaTideClientTest {

    private static final String KEY = "ab+c/d=="; // data.go.kr Decoding 키처럼 +, /, = 가 들어간 가짜 키

    private final RestClient.Builder builder = RestClient.builder();
    private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
    private final KhoaTideClient client = new KhoaTideClient(builder, "https://apis.data.go.kr", KEY);

    @Test
    void 응답을_관측값으로_바꾸고_인증키를_인코딩한다() {
        server.expect(requestTo(containsString("serviceKey=ab%2Bc%2Fd%3D%3D")))
                .andExpect(queryParam("obsCode", "DT_0091"))
                .andExpect(queryParam("reqDate", "20261204"))
                .andRespond(withSuccess("""
                        {"header":{"resultCode":"00","resultMsg":"NORMAL_SERVICE"},
                         "body":{"items":{"item":[
                           {"obsrvnDt":"2026-12-04 19:30","wtem":14.05,"bscTdlvHgt":21.5,"wspd":2.1},
                           {"obsrvnDt":"2026-12-04 19:00","wtem":null,"bscTdlvHgt":null,"wspd":null}
                         ]}}}
                        """, MediaType.APPLICATION_JSON));

        List<TideRow> rows = client.fetch("DT_0091", LocalDate.of(2026, 12, 4));

        assertThat(rows).containsExactly(
                new TideRow(LocalDateTime.of(2026, 12, 4, 19, 30), new BigDecimal("14.1"), 22, new BigDecimal("2.1")),
                new TideRow(LocalDateTime.of(2026, 12, 4, 19, 0), null, null, null));
        server.verify();
    }

    @Test
    void 결과가_한_건이면_객체로_와도_읽는다() {
        server.expect(requestTo(containsString("obsCode=DT_0091")))
                .andRespond(withSuccess("""
                        {"header":{"resultCode":"00"},
                         "body":{"items":{"item":{"obsrvnDt":"2026-12-04 00:00","wtem":14.0,"bscTdlvHgt":30.0,"wspd":1.0}}}}
                        """, MediaType.APPLICATION_JSON));

        assertThat(client.fetch("DT_0091", LocalDate.of(2026, 12, 4))).hasSize(1);
    }

    @Test
    void 오류_코드면_502로_알린다() {
        server.expect(requestTo(containsString("obsCode=DT_9999")))
                .andRespond(withSuccess("""
                        {"header":{"resultCode":"10","resultMsg":"INVALID_REQUEST_PARAMETER_ERROR"}}
                        """, MediaType.APPLICATION_JSON));

        assertThatThrownBy(() -> client.fetch("DT_9999", LocalDate.of(2026, 12, 4)))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("INVALID_REQUEST_PARAMETER_ERROR")
                .extracting("status").isEqualTo(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void 호출이_실패해도_예외_메시지에_인증키가_없다() {
        server.expect(requestTo(containsString("obsCode=DT_0091")))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

        assertThatThrownBy(() -> client.fetch("DT_0091", LocalDate.of(2026, 12, 4)))
                .isInstanceOf(ApiException.class)
                .hasNoCause()
                .message().doesNotContain("ab");
    }
}
