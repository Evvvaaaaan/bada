package com.hgu.bada.controller;

import com.hgu.bada.dto.PostCommentRequest;
import com.hgu.bada.dto.PostCommentResponse;
import com.hgu.bada.service.PostCommentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(
        name = "PostComment",
        description = "SNS 댓글 및 대댓글 API"
)
@RestController
@RequestMapping("/api/posts/{postId}/comments")
@RequiredArgsConstructor
public class PostCommentController {

    private final PostCommentService postCommentService;

    @Operation(summary = "댓글 및 대댓글 조회")
    @GetMapping
    public List<PostCommentResponse> findAll(
            @PathVariable Long postId
    ) {

        return postCommentService.findAll(postId);
    }

    @Operation(summary = "댓글 및 대댓글 등록")
    @PostMapping
    public ResponseEntity<PostCommentResponse> create(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId,
            @Valid @RequestBody PostCommentRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(postCommentService.create(
                        memberId, postId, request
                ));
    }

    @Operation(summary = "댓글 수정")
    @PutMapping("/{commentId}")
    public PostCommentResponse update(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @Valid @RequestBody PostCommentRequest request
    ) {

        return postCommentService.update(
                memberId,
                postId,
                commentId,
                request
        );
    }

    @Operation(summary = "댓글 삭제")
    @DeleteMapping("/{commentId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId,
            @PathVariable Long commentId
    ) {

        postCommentService.delete(
                memberId,
                postId,
                commentId
        );

        return ResponseEntity.noContent().build();
    }
}