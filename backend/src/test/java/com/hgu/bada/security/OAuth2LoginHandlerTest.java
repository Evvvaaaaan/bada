package com.hgu.bada.security;

import com.hgu.bada.dto.TokenResponse;
import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.service.MemberService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class OAuth2LoginHandlerTest {

    private MemberService memberService;
    private OAuth2LoginHandler handler;

    @BeforeEach
    void setUp() {
        memberService = mock(MemberService.class);
        when(memberService.loginWithProvider(any(), any(), any(), any()))
                .thenReturn(new TokenResponse("jwt-token", "Bearer", 7200, null));
        handler = new OAuth2LoginHandler(memberService);
        ReflectionTestUtils.setField(handler, "frontendUrl", "http://localhost:5173");
    }

    @Test
    void googleLoginSavesMemberAndRedirectsWithToken() throws Exception {
        var user = new DefaultOAuth2User(List.of(),
                Map.of("sub", "g-123", "name", "홍길동", "email", "hong@example.com"), "sub");
        var auth = new OAuth2AuthenticationToken(user, List.of(), "google");
        var response = new MockHttpServletResponse();

        handler.onAuthenticationSuccess(new MockHttpServletRequest(), response, auth);

        verify(memberService).loginWithProvider(AuthProvider.GOOGLE, "g-123", "홍길동", "hong@example.com");
        assertThat(response.getRedirectedUrl()).isEqualTo("http://localhost:5173/#oauth?token=jwt-token");
    }

    @Test
    void kakaoLoginReadsNestedProfile() throws Exception {
        var user = new DefaultOAuth2User(List.of(),
                Map.of("id", 98765L, "kakao_account", Map.of("profile", Map.of("nickname", "바다"))), "id");
        var auth = new OAuth2AuthenticationToken(user, List.of(), "kakao");

        handler.onAuthenticationSuccess(new MockHttpServletRequest(), new MockHttpServletResponse(), auth);

        verify(memberService).loginWithProvider(eq(AuthProvider.KAKAO), eq("98765"), eq("바다"), isNull());
    }

    @Test
    void failureRedirectsToLoginWithError() throws Exception {
        var response = new MockHttpServletResponse();
        handler.onAuthenticationFailure(new MockHttpServletRequest(), response, null);
        assertThat(response.getRedirectedUrl()).isEqualTo("http://localhost:5173/#login?error=oauth");
    }
}
