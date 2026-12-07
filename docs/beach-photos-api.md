# 해변 사진 업로드 및 다운로드 API

## 1. 개발 목적

관리자가 해변 사진을 등록하고 사용자가 해변 상세 화면에서 사진을 조회하거나 원본 파일을 다운로드할 수 있도록 구현하였다.

14주차 필수 기술인 File Handling을 적용하였으며, 서버 재배포 시에도 사진이 유지될 수 있도록 MariaDB에 이미지 데이터를 저장하는 방식을 사용하였다.

## 2. 데이터베이스 설계

### beach_photo 테이블

| 필드 | 자료형 | 설명 |
|---|---|---|
| id | BIGINT | 사진 ID (PK) |
| beach_id | BIGINT | 해변 ID (FK) |
| file_name | VARCHAR(255) | 파일 이름 |
| content_type | VARCHAR(100) | 이미지 형식 |
| file_size | BIGINT | 파일 크기 |
| data | MEDIUMBLOB | 실제 이미지 데이터 |
| created_at | DATETIME | 등록 시간 |

Beach와 BeachPhoto는 1:N 관계이다.

사진 목록 조회 시에는 이미지 원본 데이터를 제외한 메타데이터만 조회한다.

## 3. REST API 명세

| Method | Endpoint | 기능 | 권한 |
|---|---|---|---|
| POST | /api/beaches/{beachId}/photos | 사진 업로드 | 관리자 |
| GET | /api/beaches/{beachId}/photos | 사진 목록 조회 | 전체 |
| GET | /api/beaches/{beachId}/photos/{photoId} | 사진 보기 | 전체 |
| GET | /api/beaches/{beachId}/photos/{photoId}/download | 사진 다운로드 | 전체 |
| DELETE | /api/beaches/{beachId}/photos/{photoId} | 사진 삭제 | 관리자 |

## 4. 파일 업로드 설정

- 요청 형식: multipart/form-data
- 요청 파라미터: file
- 지원 형식: JPEG, PNG, WEBP
- 최대 파일 크기: 5MB
- 최대 요청 크기: 6MB
- 저장 방식: MariaDB MEDIUMBLOB
- 파일의 실제 바이트 헤더를 검사하여 이미지 형식을 확인한다.

### 응답 예시

```json
{
  "id": 1,
  "beachId": 2,
  "fileName": "beach.png",
  "contentType": "image/png",
  "fileSize": 124465,
  "createdAt": "2026-12-07T20:01:17"
}
```

## 5. 사진 조회 및 다운로드

사진 보기 API는 Content-Disposition을 inline으로 설정하여 브라우저에 이미지를 표시한다.

사진 다운로드 API는 Content-Disposition을 attachment로 설정하여 원본 파일을 내려받을 수 있도록 한다.

해변 삭제 시 관련 사진 데이터도 함께 삭제하도록 구현하였다.

## 6. 예외 처리

| HTTP Status | 오류 코드 | 설명 |
|---|---|---|
| 400 | EMPTY_FILE | 빈 파일 |
| 400 | FILE_TOO_LARGE | 파일 크기 초과 |
| 400 | INVALID_FILE_TYPE | 지원하지 않는 파일 형식 |
| 400 | INVALID_FILENAME | 잘못된 파일 이름 |
| 401 | UNAUTHORIZED | 로그인 필요 |
| 403 | 접근 권한 오류 | 관리자 권한 필요 |
| 404 | BEACH_NOT_FOUND | 존재하지 않는 해변 |
| 404 | PHOTO_NOT_FOUND | 존재하지 않는 사진 |
| 500 | FILE_READ_FAILED | 파일 읽기 실패 |

## 7. 테스트 결과

- Swagger 사진 업로드 성공
- MariaDB 사진 데이터 등록 확인
- 사진 목록 조회 성공
- 브라우저 사진 표시 성공
- 원본 사진 다운로드 성공
- Mockito Service 단위 테스트 8개 통과
- 전체 Gradle 테스트 성공

### 자동 테스트 항목

- 정상 사진 업로드
- 빈 파일 등록 제한
- 잘못된 파일 형식 제한
- 최대 파일 크기 초과 제한
- 해변별 사진 목록 조회
- 이미지 원본 데이터 일치 확인
- 존재하지 않는 사진 조회
- 사진 삭제


## 8. 향후 개발 계획

- 관리자 사진 업로드 및 미리보기 UI 구현
- 해변 상세 페이지 사진 표시
- 사진 다운로드 버튼 구현
- SNS 게시물 사진 및 동영상 업로드 기능 구현
- 배포 환경의 DB 저장 용량 확인