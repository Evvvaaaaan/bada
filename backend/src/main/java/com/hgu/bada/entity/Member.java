package com.hgu.bada.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

// 로그인 사용자. 관리자는 username/password(BCrypt), 소셜 로그인은 provider + providerId로 구분한다
@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"provider", "provider_id"}))
@Getter
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AuthProvider provider;

    @Column(name = "provider_id", nullable = false, length = 100)
    private String providerId;

    @Column(unique = true, length = 50)
    private String username;     // 관리자만 사용

    @Column(length = 100)
    private String password;     // BCrypt 해시. 관리자만 사용

    @Column(length = 100)
    private String email;

    @Column(nullable = false, length = 50)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Member() {
    }

    private Member(AuthProvider provider, String providerId, String nickname, Role role) {
        this.provider = provider;
        this.providerId = providerId;
        this.nickname = nickname;
        this.role = role;
        this.createdAt = LocalDateTime.now();
    }

    public static Member admin(String username, String encodedPassword) {
        Member m = new Member(AuthProvider.LOCAL, username, "관리자", Role.ADMIN);
        m.username = username;
        m.password = encodedPassword;
        return m;
    }

    public static Member social(AuthProvider provider, String providerId, String nickname, String email) {
        Member m = new Member(provider, providerId, nickname, Role.USER);
        m.email = email;
        return m;
    }

    public void updateProfile(String nickname, String email) {
        if (nickname != null && !nickname.isBlank()) this.nickname = nickname;
        if (email != null && !email.isBlank()) this.email = email;
    }

    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }
}
