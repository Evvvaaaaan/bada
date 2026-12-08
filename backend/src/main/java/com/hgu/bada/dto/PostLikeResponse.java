package com.hgu.bada.dto;

public record PostLikeResponse(
        Long postId,
        long likeCount,
        boolean liked
) {
}