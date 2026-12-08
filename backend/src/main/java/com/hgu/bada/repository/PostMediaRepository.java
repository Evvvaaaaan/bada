package com.hgu.bada.repository;

import com.hgu.bada.dto.PostMediaResponse;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import com.hgu.bada.entity.PostMedia;
import com.hgu.bada.entity.MediaType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostMediaRepository
        extends JpaRepository<PostMedia, Long> {

    // 게시물에 첨부된 파일 목록 조회
    List<PostMedia> findByPostIdOrderByIdAsc(Long postId);

    // 사진 또는 영상 유형별 조회
    List<PostMedia> findByMediaType(MediaType mediaType);

    // 게시물 삭제 시 관련 파일 정보 삭제
    void deleteByPostId(Long postId);

    // 특정 게시물에 속한 미디어 조회
    Optional<PostMedia> findByIdAndPostId(
            Long id, Long postId
    );

    // 이미지 원본을 제외한 사진 목록 조회
    @Query("""
        SELECT new com.hgu.bada.dto.PostMediaResponse(
            m.id,
            m.post.id,
            m.mediaType,
            m.fileName,
            m.contentType,
            m.fileSize,
            m.createdAt
        )
        FROM PostMedia m
        WHERE m.post.id = :postId
        AND m.mediaType = :mediaType
        AND m.data IS NOT NULL
        ORDER BY m.id ASC
        """)
    List<PostMediaResponse> findMediaList(
            @Param("postId") Long postId,
            @Param("mediaType") MediaType mediaType
    );
}
