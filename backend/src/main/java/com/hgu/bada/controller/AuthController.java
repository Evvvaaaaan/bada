package com.hgu.bada.controller;

import com.hgu.bada.dto.LoginRequest;
import com.hgu.bada.dto.MemberResponse;
import com.hgu.bada.dto.TokenResponse;
import com.hgu.bada.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth", description = "관리자 로그인, 내 정보. 소셜 로그인은 브라우저에서 /oauth2/authorization/{google|kakao}로 이동")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final MemberService memberService;

    @Operation(summary = "관리자 로그인 (JWT 발급)")
    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest request) {
        return memberService.login(request);
    }

    @Operation(summary = "내 정보")
    @GetMapping("/me")
    public MemberResponse me(@AuthenticationPrincipal Long memberId) {
        return memberService.me(memberId);
    }
}
