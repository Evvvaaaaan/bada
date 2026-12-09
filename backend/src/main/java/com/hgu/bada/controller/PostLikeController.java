package com.hgu.bada.controller;

import com.hgu.bada.dto.PostLikeResponse;
import com.hgu.bada.service.PostLikeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(
        name = "PostLike",
        description = "SNS 게시물 좋아요 API"
)
@RestController
@RequestMapping("/api/posts/{postId}/likes")
@RequiredArgsConstructor
public class PostLikeController {

    private final PostLikeService postLikeService;

    @Operation(summary = "게시물 좋아요 조회")
    @GetMapping
    public PostLikeResponse findLikes(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId) {

        return postLikeService.findLikes(
                memberId, postId
        );
    }

    @Operation(summary = "게시물 좋아요 등록")
    @PostMapping
    public PostLikeResponse addLike(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId) {

        return postLikeService.addLike(
                memberId, postId
        );
    }

    @Operation(summary = "게시물 좋아요 취소")
    @DeleteMapping
    public PostLikeResponse removeLike(
            @AuthenticationPrincipal Long memberId,
            @PathVariable Long postId) {

        return postLikeService.removeLike(
                memberId, postId
        );
    }
}