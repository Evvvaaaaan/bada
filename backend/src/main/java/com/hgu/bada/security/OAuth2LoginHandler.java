package com.hgu.bada.security;

import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.service.MemberService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

// Google·Kakao 로그인이 끝나면 회원을 저장하고 JWT를 만들어 프론트로 돌려보낸다.
// 토큰은 URL의 # 뒤(fragment)에 붙여 서버 로그에 남지 않게 한다: {frontend}/#oauth?token=...
@Component
@RequiredArgsConstructor
public class OAuth2LoginHandler implements AuthenticationSuccessHandler, AuthenticationFailureHandler {

    private final MemberService memberService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2AuthenticationToken token = (OAuth2AuthenticationToken) authentication;
        Map<String, Object> attrs = token.getPrincipal().getAttributes();
        AuthProvider provider = AuthProvider.valueOf(token.getAuthorizedClientRegistrationId().toUpperCase());

        String providerId;
        String nickname;
        String email;
        if (provider == AuthProvider.GOOGLE) {
            providerId = String.valueOf(attrs.get("sub"));
            nickname = (String) attrs.get("name");
            email = (String) attrs.get("email");
        } else { // KAKAO
            providerId = String.valueOf(attrs.get("id"));
            Map<?, ?> account = attrs.get("kakao_account") instanceof Map<?, ?> m ? m : Map.of();
            Map<?, ?> profile = account.get("profile") instanceof Map<?, ?> m ? m : Map.of();
            nickname = (String) profile.get("nickname");
            email = (String) account.get("email");
        }

        String jwt = memberService.loginWithProvider(provider, providerId, nickname, email).accessToken();

        // API는 JWT만 쓰므로 OAuth 과정에서 생긴 세션은 정리한다
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();

        response.sendRedirect(frontendUrl + "/#oauth?token=" + URLEncoder.encode(jwt, StandardCharsets.UTF_8));
    }

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        response.sendRedirect(frontendUrl + "/#login?error=oauth");
    }
}
