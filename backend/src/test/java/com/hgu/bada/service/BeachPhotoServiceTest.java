package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.BeachPhotoResponse;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.BeachPhoto;
import com.hgu.bada.repository.BeachPhotoRepository;
import com.hgu.bada.repository.BeachRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import java.util.List;
import java.util.Optional;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BeachPhotoServiceTest {

    @Mock
    private BeachRepository beachRepository;

    @Mock
    private BeachPhotoRepository beachPhotoRepository;

    @InjectMocks
    private BeachPhotoService beachPhotoService;

    // 테스트용 PNG 이미지
    private byte[] pngData() {
        return Base64.getDecoder().decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwC"
                        + "AAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII="
        );
    }

    // 1. 정상 사진 업로드
    @Test
    void uploadPhoto() {
        Beach beach = mock(Beach.class);

        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(beach));

        when(beach.getId()).thenReturn(2L);

        when(beachPhotoRepository.save(any(BeachPhoto.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        byte[] data = pngData();

        MockMultipartFile file = new MockMultipartFile(
                "file", "beach.png", "image/png", data
        );

        BeachPhotoResponse response =
                beachPhotoService.upload(2L, file);

        assertEquals("beach.png", response.fileName());
        assertEquals("image/png", response.contentType());
        assertEquals(2L, response.beachId());
        assertEquals((long) data.length, response.fileSize());

        verify(beachPhotoRepository).save(any(BeachPhoto.class));
    }

    // 2. 빈 파일 업로드 제한
    @Test
    void rejectEmptyFile() {
        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(mock(Beach.class)));

        MockMultipartFile file = new MockMultipartFile(
                "file", "empty.png", "image/png", new byte[0]
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> beachPhotoService.upload(2L, file)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
        assertEquals("EMPTY_FILE", exception.getCode());

        verifyNoInteractions(beachPhotoRepository);
    }

    // 3. 잘못된 파일 형식 제한
    @Test
    void rejectInvalidFileType() {
        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(mock(Beach.class)));

        // 확장자와 MIME 타입만 PNG로 위장한 파일
        MockMultipartFile file = new MockMultipartFile(
                "file", "fake.png", "image/png",
                new byte[]{1, 2, 3, 4}
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> beachPhotoService.upload(2L, file)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
        assertEquals("INVALID_FILE_TYPE", exception.getCode());

        verifyNoInteractions(beachPhotoRepository);
    }

    // 4. 5MB 초과 파일 제한
    @Test
    void rejectLargeFile() {
        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(mock(Beach.class)));

        byte[] data = new byte[5 * 1024 * 1024 + 1];

        MockMultipartFile file = new MockMultipartFile(
                "file", "large.png", "image/png", data
        );

        ApiException exception = assertThrows(
                ApiException.class,
                () -> beachPhotoService.upload(2L, file)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
        assertEquals("FILE_TOO_LARGE", exception.getCode());

        verifyNoInteractions(beachPhotoRepository);
    }

    // 5. 해변별 사진 목록 조회
    @Test
    void findPhotoList() {
        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(mock(Beach.class)));

        BeachPhotoResponse photo = new BeachPhotoResponse(
                1L, 2L, "beach.png", "image/png", 100L, null
        );

        when(beachPhotoRepository.findPhotoList(2L))
                .thenReturn(List.of(photo));

        List<BeachPhotoResponse> result =
                beachPhotoService.findAll(2L);

        assertEquals(1, result.size());
        assertEquals("beach.png", result.get(0).fileName());
    }

    // 6. 사진 원본 데이터 조회
    @Test
    void findPhotoData() {
        Beach beach = mock(Beach.class);
        byte[] data = pngData();

        BeachPhoto photo = new BeachPhoto(
                beach, "beach.png", "image/png", data
        );

        when(beachPhotoRepository.findByIdAndBeachId(1L, 2L))
                .thenReturn(Optional.of(photo));

        BeachPhoto result = beachPhotoService.findPhoto(2L, 1L);

        assertArrayEquals(data, result.getData());
        assertEquals("image/png", result.getContentType());
    }

    // 7. 존재하지 않는 사진 조회
    @Test
    void photoNotFound() {
        when(beachPhotoRepository.findByIdAndBeachId(1L, 2L))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> beachPhotoService.findPhoto(2L, 1L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatus());
        assertEquals("PHOTO_NOT_FOUND", exception.getCode());
    }

    // 8. 사진 삭제
    @Test
    void deletePhoto() {
        BeachPhoto photo = new BeachPhoto(
                mock(Beach.class),
                "beach.png", "image/png", pngData()
        );

        when(beachPhotoRepository.findByIdAndBeachId(1L, 2L))
                .thenReturn(Optional.of(photo));

        beachPhotoService.delete(2L, 1L);

        verify(beachPhotoRepository).delete(photo);
    }
}