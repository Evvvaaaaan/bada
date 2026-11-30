# REST API 명세

기본 경로는 `/api`입니다. 실행 중인 서버의 `/swagger-ui/index.html`에서 직접 호출해 볼 수 있습니다.

## 엔드포인트

| Method | Endpoint | Request | Response | HTTP Status |
|---|---|---|---|---|
| GET | `/api/beaches?region=&keyword=` | Query (선택) | `List<BeachSummaryResponse>` | 200 |
| GET | `/api/beaches/{id}` | Path | `BeachDetailResponse` | 200, 404 |
| POST | `/api/beaches` | `BeachRequest` | `BeachDetailResponse` | 201, 400, 409 |
| PUT | `/api/beaches/{id}` | `BeachRequest` | `BeachDetailResponse` | 200, 400, 404, 409 |
| DELETE | `/api/beaches/{id}` | Path | 없음 | 204, 404 |
| GET | `/api/beaches/{beachId}/observations?page=&size=` | Path, Query | `PageResponse<ObservationResponse>` | 200, 404 |
| POST | `/api/beaches/{beachId}/observations` | `ObservationRequest` | `ObservationResponse` | 201, 400, 404 |
| PUT | `/api/observations/{id}` | `ObservationRequest` | `ObservationResponse` | 200, 400, 404 |
| DELETE | `/api/observations/{id}` | Path | 없음 | 204, 404 |
| GET | `/api/observations/search` (확장 2, 예정) | region, from, to, maxWaveHeight, minWaterTemp, page, size | `PageResponse<ObservationResponse>` | 200, 400 |

- `region`은 `NAM`(남구) 또는 `BUK`(북구)입니다.
- 관측 목록 기본값은 `size=20`, 관측 시각 내림차순입니다.

## DTO

| DTO | 필드 (검증 규칙) |
|---|---|
| `BeachRequest` | `name` @NotBlank @Size(max=50), `region` @NotNull, `latitude` -90~90, `longitude` -180~180, `tideStationCode` @Size(max=20), `buoyStationId` @Size(max=20), `description` @Size(max=500) |
| `BeachSummaryResponse` | `id`, `name`, `region`, `latest`(최신 관측, 없으면 null) |
| `BeachDetailResponse` | Summary 필드 + `latitude`, `longitude`, `tideStationCode`, `buoyStationId`, `description`, `createdAt`, `updatedAt` |
| `ObservationRequest` | `observedAt` @NotNull @PastOrPresent, `waterTemp` -2~35, `tideLevel`, `waveHeight` 0~20, `windSpeed` 0~60 |
| `ObservationResponse` | `id`, `beachId`, `observedAt`, `waterTemp`, `tideLevel`, `waveHeight`, `windSpeed`, `source` |
| `PageResponse<T>` | `content`, `page`, `size`, `totalElements`, `totalPages` |
| `ErrorResponse` | `status`, `code`(예: `BEACH_NOT_FOUND`, `DUPLICATE_BEACH_NAME`, `VALIDATION_FAILED`), `message`, `timestamp` |

## 응답 예시

```http
POST /api/beaches
Content-Type: application/json

{"name": "영일대 해수욕장", "region": "BUK", "latitude": 36.05, "longitude": 129.38}
```

```json
201 Created
{"id": 1, "name": "영일대 해수욕장", "region": "BUK", "latitude": 36.05, "longitude": 129.38,
 "tideStationCode": null, "buoyStationId": null, "description": null,
 "createdAt": "2026-11-30T17:18:25", "updatedAt": "2026-11-30T17:18:25", "latest": null}
```

```json
400 Bad Request
{"status": 400, "code": "VALIDATION_FAILED",
 "message": "name: 해변 이름은 필수입니다., region: 지역(NAM, BUK)은 필수입니다.",
 "timestamp": "2026-11-30T17:18:26"}
```

## 설계 이유

- 관측 기록은 해변 없이 존재하지 않으므로 생성·조회는 `/beaches/{beachId}/observations` 아래에 둡니다. 수정·삭제는 관측 id만으로 대상이 정해지므로 `/observations/{id}`로 짧게 둡니다.
- Entity 대신 DTO를 반환합니다. LAZY 연관 때문에 생기는 직렬화 오류를 피하고, 입력 검증 규칙을 DTO에 모으며, DB 구조가 바뀌어도 응답 형식을 유지합니다.
- 결과는 상태 코드로 구분합니다. 생성 201, 삭제 204, 없는 대상 404, 입력 오류 400, 이름 중복 409.
