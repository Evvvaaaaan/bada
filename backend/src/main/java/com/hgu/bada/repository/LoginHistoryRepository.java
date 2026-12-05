package com.hgu.bada.repository;

import com.hgu.bada.entity.LoginHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Long> {

    // 전체 로그인 내역 (회원 정보를 함께 가져와 N+1 조회를 막는다)
    // SELECT h.*, m.* FROM login_history h JOIN member m ON ... ORDER BY ... LIMIT ?
    @Override
    @EntityGraph(attributePaths = "member")
    Page<LoginHistory> findAll(Pageable pageable);

    // 회원 한 명의 로그인 내역
    @EntityGraph(attributePaths = "member")
    Page<LoginHistory> findByMemberId(Long memberId, Pageable pageable);
}
