
# 해변 즐겨찾기 API

## 1. 기능 소개

사용자가 자주 방문하는 해변을 즐겨찾기에 등록하고
등록한 해변을 조회하거나 삭제할 수 있는 기능이다.

## 2. 기능 요구사항

- F10: 해변 즐겨찾기
- 동일 사용자의 동일 해변 중복 등록 방지
- 사용자별 즐겨찾기 조회 및 삭제

## 3. REST API

| Method | URL | 기능 | 성공 상태 |
|---|---|---|---|
| POST | /api/favorites | 즐겨찾기 등록 | 201 |
| GET | /api/favorites | 즐겨찾기 목록 조회 | 200 |
| DELETE | /api/favorites/{id} | 즐겨찾기 삭제 | 204 |

## 4. DTO

FavoriteRequest
- beachId: Long

FavoriteResponse
- id: Long
- beachId: Long
- beachName: String
- region: Region
- createdAt: LocalDateTime

## 5. 예외 처리

- 400: 잘못된 요청
- 404: 존재하지 않는 해변 또는 즐겨찾기
- 409: 이미 등록된 즐겨찾기

## 6. 개발 범위

13주차에는 테스트용 사용자 ID를 서버에서 지정하여
로컬 환경에서 등록, 조회, 삭제 기능을 검증한다.

14주차에는 Spring Security를 적용하여 실제 로그인
사용자를 식별하고 사용자별 접근 권한을 검증한다.

인증 구현 전에는 즐겨찾기 API를 외부에 공개하지 않는다.

해변 삭제 시 연결된 즐겨찾기도 먼저 삭제하도록
REST API 구현 단계에서 처리한다.
