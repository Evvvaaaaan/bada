package com.hgu.bada.dto;

import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Role;

import java.time.LocalDateTime;

// 관리자 회원 목록 한 줄. 비밀번호·providerId는 내보내지 않는다
public record AdminMemberResponse(
        Long id, AuthProvider provider, String nickname, String email, Role role,
        LocalDateTime createdAt, LocalDateTime lastLoginAt, int loginCount
) {
    public static AdminMemberResponse from(Member m) {
        return new AdminMemberResponse(m.getId(), m.getProvider(), m.getNickname(), m.getEmail(), m.getRole(),
                m.getCreatedAt(), m.getLastLoginAt(), m.getLoginCount());
    }
}
