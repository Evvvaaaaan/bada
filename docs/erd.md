# ERD

![ERD](images/erd.png)

실선은 MVP 관계, 점선은 확장 기능 1(해수욕지수) 관계입니다. 13주차에 구현된 테이블은 `beach`, `sea_observation`입니다.

```mermaid
erDiagram
    BEACH ||--o{ SEA_OBSERVATION : "has"
    BEACH ||--o{ BEACH_INDEX : "has (확장 1)"
    BEACH {
        BIGINT id PK
        VARCHAR name UK "50, NOT NULL"
        ENUM region "NAM, BUK / NOT NULL"
        DECIMAL latitude "9,6"
        DECIMAL longitude "9,6"
        VARCHAR tide_station_code "20"
        VARCHAR buoy_station_id "20"
        VARCHAR description "500"
        DATETIME created_at
        DATETIME updated_at
    }
    SEA_OBSERVATION {
        BIGINT id PK
        BIGINT beach_id FK "NOT NULL"
        DATETIME observed_at "NOT NULL"
        DECIMAL water_temp "4,1 (℃)"
        INT tide_level "cm"
        DECIMAL wave_height "4,2 (m)"
        DECIMAL wind_speed "4,1 (m/s)"
        ENUM source "MANUAL, KHOA_TIDE, KMA_BUOY / NOT NULL"
    }
    BEACH_INDEX {
        BIGINT id PK
        BIGINT beach_id FK "NOT NULL"
        DATE index_date "NOT NULL"
        VARCHAR time_slot "10"
        VARCHAR grade "10"
        INT score
    }
```

`sea_observation`에는 `(beach_id, observed_at, source)` 유니크 제약이 있습니다.

## 설계 이유

| 설계 결정 | 이유 |
|---|---|
| 관측값을 해변 단위로 저장 | 외부 데이터는 관측소 단위지만 사용자는 해변 단위로 찾습니다. 수집할 때 해변별 행으로 저장해 해변의 최신 상태를 조인 없이 조회합니다. |
| 단방향 `@ManyToOne` (Beach 1:N SeaObservation) | 관측 기록은 항상 한 해변에 속합니다. 양방향 매핑은 JSON 변환 시 순환 참조를 만들기 쉬워 관측 쪽에만 연관을 두고, 해변별 기록은 Repository 쿼리로 가져옵니다. |
| `(beach_id, observed_at, source)` 유니크 | 스케줄러가 같은 데이터를 다시 받아도 DB 수준에서 중복 저장을 막습니다. 같은 시각이라도 출처가 다르면 다른 기록입니다. |
| `source` 컬럼, `beach_index` 분리 | 수동 입력과 자동 수집을 한 테이블에서 구분합니다. 해수욕지수는 날짜·시간대 단위 등급이라 시각별 수치인 관측 기록과 별도 테이블로 둡니다. |

## JPA Entity 대응

| ERD | JPA |
|---|---|
| `beach.id` | `@Id @GeneratedValue(strategy = IDENTITY) Long id` |
| `beach.name` UQ NN | `@Column(nullable = false, unique = true, length = 50)` |
| `beach.region` ENUM | `@Enumerated(EnumType.STRING) Region region` |
| `sea_observation.beach_id` | `@ManyToOne(fetch = LAZY) @JoinColumn(name = "beach_id")` |
| `sea_observation.source` | `@Enumerated(EnumType.STRING) Source source` |
| UQ(beach_id, observed_at, source) | `@Table(uniqueConstraints = ...)` |
| `created_at`, `updated_at` | `@PrePersist`, `@PreUpdate` 콜백 |

실제 코드: `backend/src/main/java/com/hgu/bada/beach/Beach.java`, `backend/src/main/java/com/hgu/bada/observation/SeaObservation.java`
