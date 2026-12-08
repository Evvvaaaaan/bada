package com.hgu.bada.dto;

import com.hgu.bada.entity.BeachPhoto;

import java.time.LocalDateTime;

public record BeachPhotoResponse(

        Long id,
        Long beachId,
        String fileName,
        String contentType,
        Long fileSize,
        LocalDateTime createdAt

) {

    public static BeachPhotoResponse from(BeachPhoto photo) {
        return new BeachPhotoResponse(
                photo.getId(),
                photo.getBeach().getId(),
                photo.getFileName(),
                photo.getContentType(),
                photo.getFileSize(),
                photo.getCreatedAt()
        );
    }
}