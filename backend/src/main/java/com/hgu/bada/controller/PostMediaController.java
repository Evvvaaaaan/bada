package com.hgu.bada.controller;

import com.hgu.bada.dto.PostMediaResponse;
import com.hgu.bada.entity.PostMedia;
import com.hgu.bada.service.PostMediaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Tag(name = "PostMedia", description = "SNS 게시물 사진 API")
@RestController
@RequestMapping("/api/posts/{postId}/media")
@RequiredArgsConstructor
public class PostMediaController {

    private final PostMediaService postMediaService;

    // 1. 사진 업로드
    @Operation(summary = "SNS 게시물 사진 업로드")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostMediaResponse> upload(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId,
            @RequestParam("file") MultipartFile file) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postMediaService.upload(
                        memberId, postId, file
                ));
    }

    // 2. 사진 목록 조회
    @Operation(summary = "SNS 게시물 사진 목록 조회")
    @GetMapping
    public List<PostMediaResponse> list(
            @PathVariable Long postId) {

        return postMediaService.findAll(postId);
    }

    // 3. 사진 보기
    @Operation(summary = "SNS 게시물 사진 보기")
    @GetMapping("/{mediaId}")
    public ResponseEntity<byte[]> view(
            @PathVariable Long postId,
            @PathVariable Long mediaId) {

        PostMedia media =
                postMediaService.findPhoto(postId, mediaId);

        return imageResponse(media, false);
    }

    // 4. 사진 다운로드
    @Operation(summary = "SNS 게시물 사진 다운로드")
    @GetMapping("/{mediaId}/download")
    public ResponseEntity<byte[]> download(
            @PathVariable Long postId,
            @PathVariable Long mediaId) {

        PostMedia media =
                postMediaService.findPhoto(postId, mediaId);

        return imageResponse(media, true);
    }

    // 5. 사진 삭제
    @Operation(summary = "SNS 게시물 사진 삭제")
    @DeleteMapping("/{mediaId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId,
            @PathVariable Long mediaId) {

        postMediaService.delete(
                memberId, postId, mediaId
        );

        return ResponseEntity.noContent().build();
    }

    // 이미지 응답 생성
    private ResponseEntity<byte[]> imageResponse(
            PostMedia media, boolean download) {

        ContentDisposition disposition =
                (download
                        ? ContentDisposition.attachment()
                        : ContentDisposition.inline())
                        .filename(
                                media.getFileName(),
                                StandardCharsets.UTF_8
                        )
                        .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        media.getContentType()))
                .contentLength(media.getData().length)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(media.getData());
    }
}