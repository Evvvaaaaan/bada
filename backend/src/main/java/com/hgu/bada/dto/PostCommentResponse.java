package com.hgu.bada.dto;

import com.hgu.bada.entity.PostComment;

import java.time.LocalDateTime;

public record PostCommentResponse(
        Long id,
        Long postId,
        Long memberId,
        String nickname,
        Long parentId,
        String content,
        boolean deleted,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static PostCommentResponse from(
            PostComment comment) {

        return new PostCommentResponse(
                comment.getId(),
                comment.getPost().getId(),

                comment.isDeleted()
                        ? null
                        : comment.getMember().getId(),

                comment.isDeleted()
                        ? null
                        : comment.getMember().getNickname(),

                comment.getParent() == null
                        ? null
                        : comment.getParent().getId(),

                comment.getContent(),
                comment.isDeleted(),
                comment.getCreatedAt(),
                comment.getUpdatedAt()
        );
    }
}