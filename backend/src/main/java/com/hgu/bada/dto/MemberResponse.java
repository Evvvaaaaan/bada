package com.hgu.bada.dto;

import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Role;

// 비밀번호·providerId는 내보내지 않는다
public record MemberResponse(Long id, String nickname, String email, AuthProvider provider, Role role) {
    public static MemberResponse from(Member m) {
        return new MemberResponse(m.getId(), m.getNickname(), m.getEmail(), m.getProvider(), m.getRole());
    }
}
