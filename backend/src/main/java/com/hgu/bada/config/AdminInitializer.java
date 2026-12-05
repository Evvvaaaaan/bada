package com.hgu.bada.config;

import com.hgu.bada.entity.Member;
import com.hgu.bada.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

// ADMIN_USERNAME, ADMIN_PASSWORD 환경변수가 있으면 시작할 때 관리자 계정을 만든다(이미 있으면 비밀번호만 맞춘다).
// 비밀번호를 코드나 DB 스크립트에 적지 않기 위해서다
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminInitializer implements ApplicationRunner {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:}")
    private String username;

    @Value("${app.admin.password:}")
    private String password;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (username.isBlank() || password.isBlank()) {
            log.info("ADMIN_USERNAME/ADMIN_PASSWORD가 없어 관리자 계정을 만들지 않습니다.");
            return;
        }
        String encoded = passwordEncoder.encode(password);
        memberRepository.findByUsername(username).ifPresentOrElse(
                m -> m.changePassword(encoded),
                () -> memberRepository.save(Member.admin(username, encoded)));
        log.info("관리자 계정 준비 완료: {}", username);
    }
}
