package com.hgu.bada.repository;

import com.hgu.bada.entity.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PostCommentRepository
        extends JpaRepository<PostComment, Long> {

    // 게시물별 전체 댓글 및 대댓글 조회
    List<PostComment>
    findByPostIdOrderByCreatedAtAscIdAsc(Long postId);

    // 게시물별 일반 댓글 조회
    List<PostComment>
    findByPostIdAndParentIsNullOrderByCreatedAtAsc(
            Long postId
    );

    // 부모 댓글의 대댓글 조회
    List<PostComment>
    findByParentIdOrderByCreatedAtAsc(Long parentId);

    // 특정 게시물에 속한 댓글 조회
    Optional<PostComment> findByIdAndPostId(
            Long id, Long postId
    );

    // 삭제되지 않은 댓글 개수
    long countByPostIdAndDeletedFalse(Long postId);

    // 게시물 삭제 시 대댓글 먼저 삭제
    @Modifying(flushAutomatically = true,
               clearAutomatically = true
    )
    @Query("""
            DELETE FROM PostComment c
            WHERE c.post.id = :postId
            AND c.parent IS NOT NULL
            """)
    void deleteRepliesByPostId(
            @Param("postId") Long postId
    );

    // 대댓글 삭제 후 일반 댓글 삭제
    @Modifying(flushAutomatically = true,
               clearAutomatically = true
    )
    @Query("""
            DELETE FROM PostComment c
            WHERE c.post.id = :postId
            AND c.parent IS NULL
            """)
    void deleteRootCommentsByPostId(
            @Param("postId") Long postId
    );
}