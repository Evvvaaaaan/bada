package com.hgu.bada.config;

import com.hgu.bada.security.JwtAuthenticationFilter;
import com.hgu.bada.security.OAuth2LoginHandler;
import com.hgu.bada.security.RestAuthErrorHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthErrorHandler restAuthErrorHandler;
    private final OAuth2LoginHandler oAuth2LoginHandler;

    @Value("${app.cors.allowed-origins}")
    private List<String> allowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)          // 쿠키가 아니라 Authorization 헤더(JWT)를 쓰므로 CSRF 대상이 아님
                .cors(Customizer.withDefaults())
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                // OAuth 로그인 중(구글·카카오 왕복)에만 세션을 쓰고, API 인증은 JWT로 한다
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/error").permitAll()
                        .requestMatchers("/oauth2/**", "/login/oauth2/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/beaches/**", "/api/observations/**").permitAll()
                        .requestMatchers("/api/favorites/**", "/api/auth/me").authenticated()
                        // SNS 게시물 조회는 누구나 가능
                        .requestMatchers(HttpMethod.GET, "/api/posts", "/api/posts/**").permitAll()
                        // SNS 게시물 등록, 수정, 삭제는 로그인 필요
                        .requestMatchers("/api/posts", "/api/posts/**").authenticated()
                        // 해변·관측 기록 등록·수정·삭제는 관리자만
                        .requestMatchers("/api/beaches/**", "/api/observations/**").hasRole("ADMIN")
                        // 공공데이터 수동 수집 등 관리 기능
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .anyRequest().denyAll())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(restAuthErrorHandler)
                        .accessDeniedHandler(restAuthErrorHandler))
                .oauth2Login(o -> o
                        .successHandler(oAuth2LoginHandler)
                        .failureHandler(oAuth2LoginHandler))
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    // 프론트(Vercel, 로컬 Vite)에서 오는 요청만 허용
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(allowedOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}
