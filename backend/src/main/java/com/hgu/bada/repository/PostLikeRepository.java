package com.hgu.bada.repository;

import com.hgu.bada.entity.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostLikeRepository
        extends JpaRepository<PostLike, Long> {

    // 게시물별 좋아요 개수 조회
    long countByPostId(Long postId);

    // 회원의 좋아요 등록 여부 확인
    boolean existsByMemberIdAndPostId(
            Long memberId, Long postId
    );

    // 회원이 등록한 좋아요 조회
    Optional<PostLike> findByMemberIdAndPostId(
            Long memberId, Long postId
    );

    // 게시물 삭제 시 관련 좋아요 삭제
    void deleteByPostId(Long postId);
}