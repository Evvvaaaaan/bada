package com.hgu.bada.dto;


import com.hgu.bada.entity.MediaType;
import com.hgu.bada.entity.PostMedia;

import java.time.LocalDateTime;

public record PostMediaResponse(
        Long id,
        Long postId,
        MediaType mediaType,
        String fileName,
        String contentType,
        Long fileSize,
        LocalDateTime createdAt
) {
    public static PostMediaResponse from(PostMedia media) {
        return new PostMediaResponse(
                media.getId(),
                media.getPost().getId(),
                media.getMediaType(),
                media.getFileName(),
                media.getContentType(),
                media.getFileSize(),
                media.getCreatedAt()
        );
    }
}