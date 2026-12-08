package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.BeachPhotoResponse;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.BeachPhoto;
import com.hgu.bada.repository.BeachRepository;
import com.hgu.bada.repository.BeachPhotoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BeachPhotoService {

    private final BeachRepository beachRepository;
    private final BeachPhotoRepository beachPhotoRepository;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    // 사진 업로드
    @Transactional
    public BeachPhotoResponse upload(Long beachId, MultipartFile file) {

        Beach beach = getBeach(beachId);

        if (file == null || file.isEmpty()) {
            throw badRequest("EMPTY_FILE", "사진을 선택해주세요.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw badRequest("FILE_TOO_LARGE", "사진은 5MB 이하여야 합니다.");
        }

        try {
            byte[] data = file.getBytes();

            String contentType = detectImageType(data);

            String fileName = file.getOriginalFilename();

            if (fileName == null || fileName.isBlank()) {
                fileName = "photo";
            }

            fileName = fileName.replace('\\', '/');
            fileName = fileName.substring(fileName.lastIndexOf('/') + 1);
            fileName = fileName.replaceAll("[\\p{Cntrl}]", "_");

            if (fileName.isBlank() || fileName.length() > 255) {
                throw badRequest("INVALID_FILENAME", "파일 이름이 올바르지 않습니다.");
            }

            BeachPhoto photo = new BeachPhoto(
                    beach, fileName, contentType, data
            );

            return BeachPhotoResponse.from(
                    beachPhotoRepository.save(photo)
            );

        } catch (IOException e) {
            throw new ApiException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "FILE_READ_FAILED",
                    "사진 파일을 읽을 수 없습니다."
            );
        }
    }

    // 해변별 사진 목록 조회
    public List<BeachPhotoResponse> findAll(Long beachId) {

        getBeach(beachId);

        return beachPhotoRepository.findPhotoList(beachId);
    }

    // 사진 조회 및 다운로드
    public BeachPhoto findPhoto(Long beachId, Long photoId) {

        return beachPhotoRepository
                .findByIdAndBeachId(photoId, beachId)
                .orElseThrow(() -> ApiException.notFound(
                        "PHOTO_NOT_FOUND",
                        "사진을 찾을 수 없습니다."
                ));
    }

    // 사진 삭제
    @Transactional
    public void delete(Long beachId, Long photoId) {

        BeachPhoto photo = findPhoto(beachId, photoId);

        beachPhotoRepository.delete(photo);
    }

    // 해변 존재 여부 확인
    private Beach getBeach(Long beachId) {

        return beachRepository.findById(beachId)
                .orElseThrow(() -> ApiException.notFound(
                        "BEACH_NOT_FOUND",
                        "해변을 찾을 수 없습니다."
                ));
    }

    // 이미지 파일의 실제 헤더 검사
    private String detectImageType(byte[] data) {

        // JPEG
        if (matches(data, 0, 0xFF, 0xD8, 0xFF)) {
            return "image/jpeg";
        }

        // PNG
        if (matches(data, 0, 0x89, 0x50, 0x4E, 0x47,
                0x0D, 0x0A, 0x1A, 0x0A)) {
            return "image/png";
        }

        // WEBP
        if (matches(data, 0, 0x52, 0x49, 0x46, 0x46)
                && matches(data, 8, 0x57, 0x45, 0x42, 0x50)) {
            return "image/webp";
        }

        throw badRequest(
                "INVALID_FILE_TYPE",
                "JPG, PNG, WEBP 사진만 업로드할 수 있습니다."
        );
    }

    private boolean matches(byte[] data, int offset, int... signature) {

        if (data.length < offset + signature.length) {
            return false;
        }

        for (int i = 0; i < signature.length; i++) {
            if ((data[offset + i] & 0xFF) != signature[i]) {
                return false;
            }
        }

        return true;
    }

    private ApiException badRequest(String code, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, code, message);
    }
}