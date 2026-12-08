package com.hgu.bada.controller;

import com.hgu.bada.dto.BeachPhotoResponse;
import com.hgu.bada.entity.BeachPhoto;
import com.hgu.bada.service.BeachPhotoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Tag(name = "BeachPhoto", description = "해변 사진 관리 API")
@RestController
@RequestMapping("/api/beaches/{beachId}/photos")
@RequiredArgsConstructor
public class BeachPhotoController {

    private final BeachPhotoService beachPhotoService;

    @Operation(summary = "해변 사진 업로드")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BeachPhotoResponse> upload(
            @PathVariable Long beachId,
            @RequestParam("file") MultipartFile file) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(beachPhotoService.upload(beachId, file));
    }

    @Operation(summary = "해변 사진 목록 조회")
    @GetMapping
    public List<BeachPhotoResponse> list(
            @PathVariable Long beachId) {

        return beachPhotoService.findAll(beachId);
    }

    @Operation(summary = "해변 사진 보기")
    @GetMapping("/{photoId}")
    public ResponseEntity<byte[]> view(
            @PathVariable Long beachId,
            @PathVariable Long photoId) {

        BeachPhoto photo =
                beachPhotoService.findPhoto(beachId, photoId);

        return imageResponse(photo, false);
    }

    @Operation(summary = "해변 사진 다운로드")
    @GetMapping("/{photoId}/download")
    public ResponseEntity<byte[]> download(
            @PathVariable Long beachId,
            @PathVariable Long photoId) {

        BeachPhoto photo =
                beachPhotoService.findPhoto(beachId, photoId);

        return imageResponse(photo, true);
    }

    @Operation(summary = "해변 사진 삭제")
    @DeleteMapping("/{photoId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long beachId,
            @PathVariable Long photoId) {

        beachPhotoService.delete(beachId, photoId);

        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<byte[]> imageResponse(
            BeachPhoto photo, boolean download) {

        ContentDisposition disposition =
                (download
                        ? ContentDisposition.attachment()
                        : ContentDisposition.inline())
                        .filename(
                                photo.getFileName(),
                                StandardCharsets.UTF_8
                        )
                        .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        photo.getContentType()))
                .contentLength(photo.getFileSize())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(photo.getData());
    }
}