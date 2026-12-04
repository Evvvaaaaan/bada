package com.hgu.bada.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

// 로그인 성공 1건 = 1행. 누가(member) 어떤 방식(provider)으로 언제(loggedInAt) 로그인했는지
// IP·브라우저 정보는 개인정보라 저장하지 않는다
@Entity
@Table(name = "login_history", indexes = @Index(name = "idx_login_history_logged_in_at", columnList = "logged_in_at"))
@Getter
public class LoginHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 여러 로그인 기록(N)이 한 회원(1)에 속한다 → login_history.member_id FK
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id")
    private Member member;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AuthProvider provider;      // GOOGLE / KAKAO / LOCAL(관리자 아이디·비밀번호)

    @Column(name = "logged_in_at", nullable = false)
    private LocalDateTime loggedInAt;

    protected LoginHistory() {
    }

    public LoginHistory(Member member, LocalDateTime loggedInAt) {
        this.member = member;
        this.provider = member.getProvider();
        this.loggedInAt = loggedInAt;
    }
}
