package com.hgu.bada.controller;

import com.hgu.bada.dto.PostRequest;
import com.hgu.bada.dto.PostResponse;
import com.hgu.bada.service.PostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.hgu.bada.common.ApiException;

@Tag(name = "Post", description = "바다 SNS 게시물 API")
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @Operation(summary = "게시물 등록")
    @PostMapping
    public ResponseEntity<PostResponse> create(
            @AuthenticationPrincipal Long memberId,
            @Valid @RequestBody PostRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(postService.create(memberId, request));
    }

    @Operation(summary = "게시물 목록 조회")
    @GetMapping
    public Page<PostResponse> list(
            @RequestParam(required = false) Long beachId,
            @RequestParam(required = false) Long memberId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_PAGE",
                    "페이지 번호와 조회 개수를 확인해주세요."
            );
        }

        return postService.findAll(
                beachId,
                memberId,
                PageRequest.of(page, size)
        );
    }

    @Operation(summary = "게시물 상세 조회")
    @GetMapping("/{id}")
    public PostResponse detail(@PathVariable Long id) {
        return postService.findById(id);
    }

    @Operation(summary = "게시물 수정")
    @PutMapping("/{id}")
    public PostResponse update(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long id,
            @Valid @RequestBody PostRequest request) {

        return postService.update(memberId, id, request);
    }

    @Operation(summary = "게시물 삭제")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long id) {

        postService.delete(memberId, id);

        return ResponseEntity.noContent().build();
    }
}