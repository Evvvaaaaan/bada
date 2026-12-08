# SNS 댓글 및 대댓글 API

## 1. 개발 목적

커뮤니티 게시물에 댓글과 대댓글을 작성하여 사용자 간 소통이 가능하도록 구현하였다.

## 2. 주요 기능

- 게시물별 댓글 및 대댓글 조회
- 일반 댓글 및 1단계 대댓글 등록
- 댓글 및 대댓글 수정·삭제
- JWT 인증 및 작성자 권한 검증
- 부모 댓글 삭제 시 기존 대댓글 유지
- 다른 게시물에 속한 댓글 참조 제한
- 댓글 최대 500자 입력 제한

## 3. REST API 명세

| Method | Endpoint | 설명 | 인증 |
|---|---|---|---|
| GET | /api/posts/{postId}/comments | 댓글 및 대댓글 조회 | 불필요 |
| POST | /api/posts/{postId}/comments | 댓글 및 대댓글 등록 | 필수 |
| PUT | /api/posts/{postId}/comments/{commentId} | 댓글 수정 | 필수 |
| DELETE | /api/posts/{postId}/comments/{commentId} | 댓글 삭제 | 필수 |

## 4. 요청 데이터

### 일반 댓글 등록

```json
{
    "content": "영일대 야경이 정말 예쁘네요!",
    "parentId": null
}
```

### 대댓글 등록

```json
{
    "content": "감사합니다!",
    "parentId": 33
}
```

일반 댓글은 parentId를 null로 전달하고, 대댓글은 부모 댓글의 ID를 전달한다. 대댓글의 대댓글은 작성할 수 없다.

### 댓글 수정

```json
{
    "content": "수정된 댓글입니다.",
    "parentId": null
}
```

대댓글을 수정할 때는 기존 parentId를 유지해야 한다.

## 5. 응답 데이터

```json
{
    "id": 33,
    "postId": 28,
    "memberId": 16,
    "nickname": "관리자",
    "parentId": null,
    "content": "예쁘네요",
    "deleted": false,
    "createdAt": "2026-12-08T23:30:02",
    "updatedAt": null
}
```

| 필드 | 설명 |
|---|---|
| id | 댓글 고유 번호 |
| postId | 게시물 번호 |
| memberId | 작성자 번호 |
| nickname | 작성자 닉네임 |
| parentId | 부모 댓글 번호 |
| content | 댓글 내용 |
| deleted | 논리적 삭제 여부 |
| createdAt | 작성 시간 |
| updatedAt | 수정 시간 |

댓글 목록 조회 시 댓글과 대댓글이 배열 형태로 반환된다.

## 6. HTTP 응답 코드

| 상태 코드 | 설명 |
|---|---|
| 200 | 댓글 조회 및 수정 성공 |
| 201 | 댓글 등록 성공 |
| 204 | 댓글 삭제 성공 |
| 400 | 잘못된 입력값 또는 허용되지 않는 대댓글 요청 |
| 401 | 로그인 필요 |
| 403 | 작성자 권한 없음 |
| 404 | 존재하지 않는 게시물, 회원 또는 댓글 |

## 7. 예외 처리

- POST_NOT_FOUND: 존재하지 않는 게시물
- MEMBER_NOT_FOUND: 존재하지 않는 회원
- COMMENT_NOT_FOUND: 존재하지 않거나 해당 게시물에 속하지 않는 댓글
- COMMENT_ACCESS_DENIED: 작성자가 아닌 회원의 수정 및 삭제 요청
- REPLY_DEPTH_EXCEEDED: 2단계 이상의 대댓글 등록 요청
- COMMENT_DELETED: 삭제된 댓글에 대한 수정 또는 답글 작성 요청
- PARENT_CHANGE_NOT_ALLOWED: 댓글 수정 시 부모 댓글 변경 요청
- UNAUTHORIZED: 비로그인 사용자의 등록, 수정 및 삭제 요청

## 8. 데이터베이스 구조

PostComment Entity에 자기 참조 연관관계를 적용하여 댓글과 대댓글을 하나의 테이블에서 관리하였다.

| 컬럼 | 설명 |
|---|---|
| id | 기본키 |
| member_id | 회원 외래키 |
| post_id | 게시물 외래키 |
| parent_id | 부모 댓글 외래키 |
| content | 댓글 내용 |
| deleted | 삭제 여부 |
| created_at | 작성 시간 |
| updated_at | 수정 시간 |

부모 댓글 삭제 시 논리적 삭제를 적용하여 기존 대댓글을 유지하도록 구현하였다. 삭제된 댓글은 작성자 정보가 반환되지 않으며, 내용은 '삭제된 댓글입니다.'로 표시된다.

게시물 전체를 삭제할 때는 관련 대댓글과 일반 댓글을 순서대로 삭제한다.

## 9. 프론트엔드 구현

- CommentSection 컴포넌트 구현
- CommentItem 컴포넌트 구현
- 기존 PostCard 및 API client 연동
- 삭제되지 않은 댓글과 대댓글의 개수 표시
- 댓글 목록 접기 및 펼치기
- 댓글 및 대댓글 입력창 구현
- 작성자별 수정 및 삭제 버튼 표시
- 비로그인 사용자 로그인 페이지 이동
- API 응답에 따른 댓글 목록 갱신
- 댓글 입력 길이 제한 및 오류 처리

## 10. 자동 테스트

JUnit과 Mockito를 활용하여 다음 테스트를 작성하였다.

1. 댓글 목록 조회
2. 일반 댓글 등록
3. 대댓글 등록
4. 2단계 이상 대댓글 등록 제한
5. 댓글 수정
6. 다른 회원의 댓글 수정 제한
7. 댓글 논리적 삭제
8. 비로그인 사용자의 댓글 등록 제한
9. 다른 게시물에 속한 댓글 참조 제한

## 11. 향후 개발 계획

- 커뮤니티 페이지 전체 UI/UX 개선
- 좋아요 및 댓글 버튼 배치 개선
- 모바일 반응형 레이아웃 개선
- 홈 화면 커뮤니티 미리보기
- 최종 통합 테스트 및 배포