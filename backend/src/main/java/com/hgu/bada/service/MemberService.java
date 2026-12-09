package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.LoginRequest;
import com.hgu.bada.dto.MemberResponse;
import com.hgu.bada.dto.TokenResponse;
import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.LoginHistory;
import com.hgu.bada.repository.LoginHistoryRepository;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.security.JwtProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;

    // 관리자 로그인: 아이디가 없거나 비밀번호가 틀리면 같은 401을 준다(어느 쪽이 틀렸는지 알려주지 않음)
    // 실패한 로그인은 기록하지 않는다
    @Transactional
    public TokenResponse login(LoginRequest request) {
        Member member = memberRepository.findByUsername(request.username())
                .filter(m -> m.getPassword() != null && passwordEncoder.matches(request.password(), m.getPassword()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED,
                        "INVALID_CREDENTIALS", "아이디 또는 비밀번호가 올바르지 않습니다."));
        recordLogin(member);
        return issue(member);
    }

    // 소셜 로그인: 처음이면 회원을 만들고, 이미 있으면 닉네임·이메일만 갱신한다
    @Transactional
    public TokenResponse loginWithProvider(AuthProvider provider, String providerId, String nickname, String email) {
        Member member = memberRepository.findByProviderAndProviderId(provider, providerId)
                .map(m -> { m.updateProfile(nickname, email); return m; })
                .orElseGet(() -> memberRepository.save(Member.social(provider, providerId,
                        nickname == null || nickname.isBlank() ? provider.name() + " 사용자" : nickname, email)));
        recordLogin(member);
        return issue(member);
    }

    public MemberResponse me(Long memberId) {
        return memberRepository.findById(memberId)
                .map(MemberResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED,
                        "MEMBER_NOT_FOUND", "로그인 정보가 유효하지 않습니다."));
    }

    // 회원의 마지막 로그인·횟수를 갱신하고 로그인 내역 한 줄을 남긴다
    private void recordLogin(Member member) {
        LocalDateTime now = LocalDateTime.now();
        member.recordLogin(now);
        loginHistoryRepository.save(new LoginHistory(member, now));
    }

    private TokenResponse issue(Member member) {
        return new TokenResponse(jwtProvider.createToken(member), "Bearer",
                jwtProvider.ttlSeconds(), MemberResponse.from(member));
    }
}
