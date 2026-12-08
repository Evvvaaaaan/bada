package com.hgu.bada.repository;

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
}
