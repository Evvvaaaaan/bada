package com.hgu.bada.dto;

import com.hgu.bada.entity.Post;

import java.time.LocalDateTime;

public record PostResponse(

        Long id,
        Long memberId,
        String nickname,
        Long beachId,
        String beachName,
        String content,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    public static PostResponse from(Post post) {
        return new PostResponse(
                post.getId(),
                post.getMember().getId(),
                post.getMember().getNickname(),
                post.getBeach().getId(),
                post.getBeach().getName(),
                post.getContent(),
                post.getCreatedAt(),
                post.getUpdatedAt()
        );
    }
}
