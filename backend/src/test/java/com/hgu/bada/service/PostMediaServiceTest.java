package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostMediaResponse;
import com.hgu.bada.entity.MediaType;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.entity.PostMedia;
import com.hgu.bada.repository.PostMediaRepository;
import com.hgu.bada.repository.PostRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import java.util.Base64;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PostMediaServiceTest {

    @Mock
    private PostRepository postRepository;

    @Mock
    private PostMediaRepository postMediaRepository;

    @InjectMocks
    private PostMediaService postMediaService;

    private static final Long MEMBER_ID = 1L;
    private static final Long POST_ID = 28L;
    private static final Long MEDIA_ID = 9L;

    // 테스트용 PNG 이미지 데이터
    private final byte[] imageData = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jM1sAAAAASUVORK5CYII="
    );

    // 테스트용 게시물 생성
    private Post mockPost() {

        Member member = mock(Member.class);
        Post post = mock(Post.class);

        when(member.getId()).thenReturn(MEMBER_ID);
        when(post.getMember()).thenReturn(member);
        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        return post;
    }

    // 테스트용 이미지 파일 생성
    private MockMultipartFile imageFile() {

        return new MockMultipartFile(
                "file",
                "beach.png",
                "image/png",
                imageData
        );
    }

    // 1. 정상 사진 업로드
    @Test
    void uploadSuccess() {

        Post post = mockPost();

        when(post.getId()).thenReturn(POST_ID);

        when(postMediaRepository.save(any(PostMedia.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        PostMediaResponse response =
                postMediaService.upload(
                        MEMBER_ID,
                        POST_ID,
                        imageFile()
                );

        assertEquals(POST_ID, response.postId());
        assertEquals(MediaType.IMAGE, response.mediaType());
        assertEquals("beach.png", response.fileName());
        assertEquals("image/png", response.contentType());
        assertEquals((long) imageData.length,
                response.fileSize());

        verify(postMediaRepository)
                .save(any(PostMedia.class));
    }

    // 2. 존재하지 않는 게시물
    @Test
    void uploadPostNotFound() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        MEMBER_ID, POST_ID, imageFile()
                )
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatus()
        );

        assertEquals(
                "POST_NOT_FOUND",
                exception.getCode()
        );
    }

    // 3. 다른 회원의 사진 업로드 제한
    @Test
    void uploadForbidden() {

        mockPost();

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        2L, POST_ID, imageFile()
                )
        );

        assertEquals(
                HttpStatus.FORBIDDEN,
                exception.getStatus()
        );

        assertEquals(
                "POST_ACCESS_DENIED",
                exception.getCode()
        );

        verify(postMediaRepository, never())
                .save(any(PostMedia.class));
    }

    // 4. 빈 파일 업로드 제한
    @Test
    void uploadEmptyFile() {

        mockPost();

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "empty.png",
                "image/png",
                new byte[0]
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        MEMBER_ID, POST_ID, file
                )
        );

        assertEquals("EMPTY_FILE", exception.getCode());
    }

    // 5. 잘못된 파일 형식 제한
    @Test
    void uploadInvalidFileType() {

        mockPost();

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.txt",
                "text/plain",
                "invalid image".getBytes()
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        MEMBER_ID, POST_ID, file
                )
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatus()
        );

        assertEquals(
                "INVALID_FILE_TYPE",
                exception.getCode()
        );
    }

    // 6. 최대 파일 용량 초과 제한
    @Test
    void uploadFileTooLarge() {

        mockPost();

        byte[] largeData = new byte[
                5 * 1024 * 1024 + 1
                ];

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "large.png",
                "image/png",
                largeData
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        MEMBER_ID, POST_ID, file
                )
        );

        assertEquals(
                "FILE_TOO_LARGE",
                exception.getCode()
        );
    }

    // 7. 게시물별 사진 목록 조회
    @Test
    void findAllSuccess() {

        Post post = mock(Post.class);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        PostMediaResponse response =
                new PostMediaResponse(
                        MEDIA_ID,
                        POST_ID,
                        MediaType.IMAGE,
                        "beach.png",
                        "image/png",
                        (long) imageData.length,
                        null
                );

        when(postMediaRepository.findMediaList(
                POST_ID, MediaType.IMAGE))
                .thenReturn(List.of(response));

        List<PostMediaResponse> result =
                postMediaService.findAll(POST_ID);

        assertEquals(1, result.size());
        assertEquals(MEDIA_ID, result.get(0).id());
    }

    // 8. 이미지 원본 조회
    @Test
    void findPhotoSuccess() {

        Post post = mock(Post.class);

        PostMedia media = new PostMedia(
                post,
                MediaType.IMAGE,
                "beach.png",
                "database",
                "image/png",
                imageData
        );

        when(postMediaRepository.findByIdAndPostId(
                MEDIA_ID, POST_ID))
                .thenReturn(Optional.of(media));

        PostMedia result = postMediaService.findPhoto(
                POST_ID, MEDIA_ID
        );

        assertEquals("beach.png", result.getFileName());

        assertArrayEquals(
                imageData,
                result.getData()
        );
    }

    // 9. 존재하지 않는 사진 조회
    @Test
    void findPhotoNotFound() {

        when(postMediaRepository.findByIdAndPostId(
                MEDIA_ID, POST_ID))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.findPhoto(
                        POST_ID, MEDIA_ID
                )
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatus()
        );

        assertEquals(
                "MEDIA_NOT_FOUND",
                exception.getCode()
        );
    }

    // 10. 작성자의 사진 삭제
    @Test
    void deleteSuccess() {

        Post post = mockPost();

        PostMedia media = new PostMedia(
                post,
                MediaType.IMAGE,
                "beach.png",
                "database",
                "image/png",
                imageData
        );

        when(postMediaRepository.findByIdAndPostId(
                MEDIA_ID, POST_ID))
                .thenReturn(Optional.of(media));

        postMediaService.delete(
                MEMBER_ID, POST_ID, MEDIA_ID
        );

        verify(postMediaRepository).delete(media);
    }

    // 11. 다른 회원의 사진 삭제 제한
    @Test
    void deleteForbidden() {

        mockPost();

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.delete(
                        2L, POST_ID, MEDIA_ID
                )
        );

        assertEquals(
                HttpStatus.FORBIDDEN,
                exception.getStatus()
        );

        verify(postMediaRepository, never())
                .delete(any(PostMedia.class));
    }

    // 12. 비로그인 사진 업로드 제한
    @Test
    void uploadUnauthorized() {

        Post post = mock(Post.class);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postMediaService.upload(
                        null, POST_ID, imageFile()
                )
        );

        assertEquals(
                HttpStatus.UNAUTHORIZED,
                exception.getStatus()
        );
    }
}