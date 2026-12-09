package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostMediaResponse;
import com.hgu.bada.entity.MediaType;
import com.hgu.bada.entity.Post;
import com.hgu.bada.entity.PostMedia;
import com.hgu.bada.repository.PostMediaRepository;
import com.hgu.bada.repository.PostRepository;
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
public class PostMediaService {

    private final PostRepository postRepository;
    private final PostMediaRepository postMediaRepository;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    // 1. SNS 게시물 사진 업로드
    @Transactional
    public PostMediaResponse upload(
            Long memberId,
            Long postId,
            MultipartFile file
    ) {
        Post post = getPost(postId);

        validateOwner(post, memberId);

        if (file == null || file.isEmpty()) {
            throw badRequest(
                    "EMPTY_FILE",
                    "사진을 선택해주세요."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw badRequest(
                    "FILE_TOO_LARGE",
                    "사진은 5MB 이하여야 합니다."
            );
        }

        try {
            byte[] data = file.getBytes();

            String contentType = detectImageType(data);
            String fileName = normalizeFileName(
                    file.getOriginalFilename()
            );

            PostMedia media = new PostMedia(
                    post,
                    MediaType.IMAGE,
                    fileName,
                    "database",
                    contentType,
                    data
            );

            return PostMediaResponse.from(
                    postMediaRepository.save(media)
            );

        } catch (IOException e) {
            throw new ApiException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "FILE_READ_FAILED",
                    "사진 파일을 읽을 수 없습니다."
            );
        }
    }

    // 2. 게시물별 사진 목록 조회
    public List<PostMediaResponse> findAll(Long postId) {

        getPost(postId);

        return postMediaRepository.findMediaList(
                postId,
                MediaType.IMAGE
        );
    }

    // 3. 사진 원본 조회 및 다운로드
    public PostMedia findPhoto(Long postId, Long mediaId) {

        PostMedia media = postMediaRepository
                .findByIdAndPostId(mediaId, postId)
                .orElseThrow(() -> ApiException.notFound(
                        "MEDIA_NOT_FOUND",
                        "사진을 찾을 수 없습니다."
                ));

        if (media.getMediaType() != MediaType.IMAGE
                || media.getData() == null
                || media.getData().length == 0) {

            throw ApiException.notFound(
                    "MEDIA_NOT_FOUND",
                    "사진을 찾을 수 없습니다."
            );
        }

        return media;
    }

    // 4. 사진 삭제
    @Transactional
    public void delete(
            Long memberId,
            Long postId,
            Long mediaId
    ) {
        Post post = getPost(postId);

        validateOwner(post, memberId);

        PostMedia media = findPhoto(postId, mediaId);

        postMediaRepository.delete(media);
    }

    // 게시물 존재 여부 확인
    private Post getPost(Long postId) {

        return postRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound(
                        "POST_NOT_FOUND",
                        "게시물을 찾을 수 없습니다."
                ));
    }

    // 게시물 작성자 권한 검증
    private void validateOwner(Post post, Long memberId) {

        if (memberId == null) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "로그인이 필요합니다."
            );
        }

        if (!post.getMember().getId().equals(memberId)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "POST_ACCESS_DENIED",
                    "작성자만 사진을 등록하거나 삭제할 수 있습니다."
            );
        }
    }

    // 파일 이름 검증
    private String normalizeFileName(String fileName) {

        if (fileName == null || fileName.isBlank()) {
            fileName = "photo";
        }

        fileName = fileName.replace('\\', '/');

        fileName = fileName.substring(
                fileName.lastIndexOf('/') + 1
        );

        fileName = fileName.replaceAll(
                "[\\p{Cntrl}]", "_"
        );

        if (fileName.isBlank() || fileName.length() > 255) {
            throw badRequest(
                    "INVALID_FILENAME",
                    "파일 이름이 올바르지 않습니다."
            );
        }

        return fileName;
    }

    // 이미지 파일의 실제 바이트 헤더 검사
    private String detectImageType(byte[] data) {

        // JPEG
        if (matches(data, 0, 0xFF, 0xD8, 0xFF)) {
            return "image/jpeg";
        }

        // PNG
        if (matches(data, 0,
                0x89, 0x50, 0x4E, 0x47,
                0x0D, 0x0A, 0x1A, 0x0A)) {
            return "image/png";
        }

        // WEBP
        if (matches(data, 0,
                0x52, 0x49, 0x46, 0x46)
                && matches(data, 8,
                0x57, 0x45, 0x42, 0x50)) {

            return "image/webp";
        }

        throw badRequest(
                "INVALID_FILE_TYPE",
                "JPG, PNG, WEBP 사진만 업로드할 수 있습니다."
        );
    }

    private boolean matches(
            byte[] data,
            int offset,
            int... signature
    ) {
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

    private ApiException badRequest(
            String code,
            String message
    ) {
        return new ApiException(
                HttpStatus.BAD_REQUEST,
                code,
                message
        );
    }
}