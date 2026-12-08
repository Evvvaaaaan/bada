package com.hgu.bada.repository;


import com.hgu.bada.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostRepository
        extends JpaRepository<Post, Long> {

    // 전체 게시물 최신순 조회
    Page<Post> findAllByOrderByCreatedAtDescIdDesc(
            Pageable pageable);

    // 해변별 게시물 조회
    Page<Post> findByBeachIdOrderByCreatedAtDescIdDesc(
            Long beachId, Pageable pageable);

    // 회원별 게시물 조회
    Page<Post> findByMemberIdOrderByCreatedAtDescIdDesc(
            Long memberId, Pageable pageable);

    // 작성자 본인의 게시물인지 확인
    Optional<Post> findByIdAndMemberId(
            Long id, Long memberId);

    // 해변 삭제 전 관련 게시물 존재 여부 확인
    boolean existsByBeachId(Long beachId);
}