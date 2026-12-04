package com.hgu.bada.dto;

import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.LoginHistory;

import java.time.LocalDateTime;

// 관리자 로그인 내역 한 줄: 누가, 어떤 방식으로, 언제
public record LoginHistoryResponse(Long id, Long memberId, String nickname, String email,
                                   AuthProvider provider, LocalDateTime loggedInAt) {
    public static LoginHistoryResponse from(LoginHistory h) {
        return new LoginHistoryResponse(h.getId(), h.getMember().getId(), h.getMember().getNickname(),
                h.getMember().getEmail(), h.getProvider(), h.getLoggedInAt());
    }
}
