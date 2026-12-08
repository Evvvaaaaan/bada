# SNS 게시물 사진 API

## 1. 개발 목적

로그인한 회원이 자신의 SNS 게시물에 바다 사진을 첨부하고, 다른 사용자가 사진을 조회하거나 다운로드할 수 있도록 구현하였다.

## 2. 주요 기능

- SNS 게시물 사진 업로드
- 게시물별 사진 목록 조회
- 사진 원본 보기 및 다운로드
- 사진 삭제
- 게시물 삭제 시 관련 미디어 데이터 삭제
- 이미지 형식 및 파일 크기 검증
- JWT 인증 및 게시물 작성자 권한 검증

## 3. API 명세

| Method | Endpoint | 설명 | 권한 |
|---|---|---|---|
| POST | /api/posts/{postId}/media | 사진 업로드 | 작성자 |
| GET | /api/posts/{postId}/media | 사진 목록 조회 | 누구나 |
| GET | /api/posts/{postId}/media/{mediaId} | 사진 보기 | 누구나 |
| GET | /api/posts/{postId}/media/{mediaId}/download | 사진 다운로드 | 누구나 |
| DELETE | /api/posts/{postId}/media/{mediaId} | 사진 삭제 | 작성자 |

## 4. 데이터베이스 구조

기존 post_media 테이블을 확장하여 사진 원본 데이터를 저장하도록 구현하였다.

| 필드 | 설명 |
|---|---|
| id | 미디어 고유 ID |
| post_id | 게시물 ID (외래키) |
| media_type | 미디어 유형 |
| file_name | 원본 파일 이름 |
| file_path | 저장 방식 구분 |
| content_type | 이미지 MIME 타입 |
| file_size | 파일 크기 |
| data | 이미지 원본 데이터 (MEDIUMBLOB) |
| created_at | 등록 시간 |

기존 PostMedia Entity와 Repository를 재사용하였으며, 사진 목록 조회 시 DTO를 활용하여 이미지 원본 데이터가 포함되지 않도록 하였다.

## 5. 파일 업로드 조건

- 요청 형식: multipart/form-data
- 파일 파라미터: file
- 허용 형식: JPG, PNG, WEBP
- 최대 파일 크기: 5MB
- 파일의 실제 바이트 헤더를 검사하여 이미지 형식 검증
- 파일 이름에서 경로 및 제어문자 제거

## 6. 인증 및 권한

- 사진 등록 및 삭제는 로그인한 게시물 작성자만 가능하다.
- JWT 인증을 통해 회원 ID를 가져온다.
- 사진 조회 및 다운로드는 로그인하지 않아도 가능하다.
- 다른 회원의 게시물에 사진을 등록하거나 삭제할 수 없다.

## 7. HTTP 응답 코드

| 상태 코드 | 설명 |
|---|---|
| 200 OK | 사진 조회 및 다운로드 성공 |
| 201 Created | 사진 등록 성공 |
| 204 No Content | 사진 삭제 성공 |
| 400 Bad Request | 잘못된 파일 형식, 빈 파일 등 |
| 401 Unauthorized | 로그인 필요 |
| 403 Forbidden | 게시물 작성자 권한 없음 |
| 404 Not Found | 게시물 또는 사진이 존재하지 않음 |

파일 용량 제한은 Service 및 Spring Multipart 설정을 통해 처리한다.

## 8. 구현 파일

- entity/PostMedia.java
- repository/PostMediaRepository.java
- dto/PostMediaResponse.java
- service/PostMediaService.java
- controller/PostMediaController.java
- test/service/PostMediaServiceTest.java

## 9. 테스트 결과

### Swagger 및 MariaDB 테스트

- 사진 업로드 성공
- MariaDB 이미지 원본 저장 확인
- 사진 목록 조회 및 이미지 표시 확인
- 사진 다운로드 확인
- 잘못된 파일 형식 검증
- 비로그인 접근 제한 확인
- 게시물 작성자 권한 검증
- 사진 삭제 확인
- 게시물 삭제 시 관련 사진 데이터 삭제 확인

### 자동 테스트

JUnit과 Mockito를 활용한 Service 단위 테스트 12개를 작성하였다.

- 정상 사진 업로드
- 존재하지 않는 게시물
- 다른 회원의 사진 업로드 제한
- 빈 파일 업로드 제한
- 잘못된 파일 형식 제한
- 최대 파일 용량 초과 제한
- 게시물별 사진 목록 조회
- 이미지 원본 조회
- 존재하지 않는 사진 조회
- 작성자의 사진 삭제
- 다른 회원의 사진 삭제 제한
- 비로그인 사진 업로드 제한

Service 단위 테스트 및 전체 Gradle 테스트를 통과하였다.

## 10. 향후 개발 계획

- SNS 피드 프론트엔드 구현
- 게시물 작성 화면 및 사진 첨부 기능
- 사진 미리보기 및 다운로드 UI
- 좋아요 및 댓글 기능
