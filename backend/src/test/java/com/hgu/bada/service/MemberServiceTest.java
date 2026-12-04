package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.LoginRequest;
import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.LoginHistory;
import com.hgu.bada.entity.Member;
import com.hgu.bada.repository.LoginHistoryRepository;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.security.JwtProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// 로그인 성공 시 마지막 로그인·횟수·내역이 남고, 실패하면 남지 않는지
@ExtendWith(MockitoExtension.class)
class MemberServiceTest {

    @Mock MemberRepository memberRepository;
    @Mock LoginHistoryRepository loginHistoryRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtProvider jwtProvider;
    @InjectMocks MemberService memberService;

    @Test
    void 관리자_로그인에_성공하면_횟수와_내역을_남긴다() {
        Member admin = Member.admin("admin", "hash");
        when(memberRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("pw", "hash")).thenReturn(true);
        when(jwtProvider.createToken(admin)).thenReturn("jwt");

        memberService.login(new LoginRequest("admin", "pw"));

        assertThat(admin.getLoginCount()).isEqualTo(1);
        assertThat(admin.getLastLoginAt()).isNotNull();
        ArgumentCaptor<LoginHistory> saved = ArgumentCaptor.forClass(LoginHistory.class);
        verify(loginHistoryRepository).save(saved.capture());
        assertThat(saved.getValue().getMember()).isSameAs(admin);
        assertThat(saved.getValue().getProvider()).isEqualTo(AuthProvider.LOCAL);
        assertThat(saved.getValue().getLoggedInAt()).isEqualTo(admin.getLastLoginAt());
    }

    @Test
    void 비밀번호가_틀리면_기록하지_않는다() {
        Member admin = Member.admin("admin", "hash");
        when(memberRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("wrong", "hash")).thenReturn(false);

        assertThatThrownBy(() -> memberService.login(new LoginRequest("admin", "wrong")))
                .isInstanceOf(ApiException.class);

        assertThat(admin.getLoginCount()).isZero();
        assertThat(admin.getLastLoginAt()).isNull();
        verify(loginHistoryRepository, never()).save(any());
    }

    @Test
    void 소셜_로그인을_다시_하면_횟수가_쌓인다() {
        Member user = Member.social(AuthProvider.GOOGLE, "sub-1", "바다", "sea@example.com");
        when(memberRepository.findByProviderAndProviderId(AuthProvider.GOOGLE, "sub-1")).thenReturn(Optional.of(user));
        when(jwtProvider.createToken(user)).thenReturn("jwt");

        memberService.loginWithProvider(AuthProvider.GOOGLE, "sub-1", "바다", "sea@example.com");
        memberService.loginWithProvider(AuthProvider.GOOGLE, "sub-1", "바다", "sea@example.com");

        assertThat(user.getLoginCount()).isEqualTo(2);
        verify(loginHistoryRepository, times(2)).save(any(LoginHistory.class));
    }

    @Test
    void 처음_소셜_로그인하면_회원을_만들고_첫_로그인을_기록한다() {
        when(memberRepository.findByProviderAndProviderId(AuthProvider.KAKAO, "123")).thenReturn(Optional.empty());
        when(memberRepository.save(any(Member.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtProvider.createToken(any(Member.class))).thenReturn("jwt");

        var token = memberService.loginWithProvider(AuthProvider.KAKAO, "123", "파도", null);

        assertThat(token.member().provider()).isEqualTo(AuthProvider.KAKAO);
        ArgumentCaptor<LoginHistory> saved = ArgumentCaptor.forClass(LoginHistory.class);
        verify(loginHistoryRepository).save(saved.capture());
        assertThat(saved.getValue().getMember().getLoginCount()).isEqualTo(1);
        assertThat(saved.getValue().getProvider()).isEqualTo(AuthProvider.KAKAO);
    }
}
