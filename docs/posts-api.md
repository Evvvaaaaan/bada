# SNS 게시물 설계

## 1. 개발 목적

사용자가 해변에서 촬영한 사진과 동영상을 게시물로 등록하고 다른 사용자와 공유할 수 있도록 SNS 기능의 기반을 구현하였다.

## 2. 데이터베이스 설계

### Post

| 필드 | 설명 |
|---|---|
| id | 게시물 고유 번호 |
| member_id | 작성자 번호 |
| beach_id | 관련 해변 번호 |
| content | 게시물 내용 |
| created_at | 작성 시간 |
| updated_at | 수정 시간 |

### PostMedia

| 필드 | 설명 |
|---|---|
| id | 미디어 고유 번호 |
| post_id | 게시물 번호 |
| media_type | IMAGE 또는 VIDEO |
| file_name | 파일 이름 |
| file_path | 파일 저장 위치 또는 저장소 키 |
| content_type | 파일 MIME 타입 |
| file_size | 파일 크기 |
| created_at | 등록 시간 |

## 3. Entity 연관관계

- Member와 Post: 1:N
- Beach와 Post: 1:N
- Post와 PostMedia: 1:N

## 4. 주요 구현 기능

- 게시물 및 미디어 정보 저장
- 해변별 게시물 조회
- 회원별 게시물 조회
- 게시물 최신순 정렬 및 페이지네이션
- 게시물 작성자 확인을 위한 조회 메서드
- 사진과 동영상 유형 구분
- 관련 게시물이 존재하는 해변의 삭제 제한 코드 추가

## 5. API 설계 (추후 구현 예정)

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /api/posts | 전체 게시물 조회 |
| GET | /api/posts/{id} | 게시물 상세 조회 |
| POST | /api/posts | 게시물 등록 |
| PUT | /api/posts/{id} | 게시물 수정 |
| DELETE | /api/posts/{id} | 게시물 삭제 |

게시물 수정 및 삭제는 작성자만 수행할 수 있도록 구현할 예정이다.

## 6. 테스트 결과

- MariaDB 테이블 생성 확인
- 외래키 연관관계 3개 확인
- 게시물 저장 및 조회 테스트
- 해변별, 회원별 조회 테스트
- 미디어 메타데이터 저장 테스트
- 게시물 및 미디어 정보 삭제 테스트
- 전체 Gradle 테스트 성공

## 7. 향후 개발 계획

- PostService 및 PostController 구현
- 사진 업로드 및 다운로드
- 동영상 업로드 및 재생
- SNS 피드 UI 구현
- 좋아요 및 댓글 기능 구현
- 쇼츠 기능 구현

실제 파일 저장 및 REST API는 이번 작업 범위에 포함되지 않는다.