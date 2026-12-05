package com.hgu.bada.repository;

import com.hgu.bada.entity.SeaObservation;
import com.hgu.bada.entity.Source;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SeaObservationRepository extends JpaRepository<SeaObservation, Long> {

    // 해변의 가장 최근 관측 1건 (해변 목록 카드, 상세 화면 최신값)
    // SELECT * FROM sea_observation WHERE beach_id = ? ORDER BY observed_at DESC LIMIT 1
    Optional<SeaObservation> findTopByBeachIdOrderByObservedAtDesc(Long beachId);

    // 해변의 관측 기록을 페이지 단위로 (정렬은 Pageable로 전달)
    // SELECT * FROM sea_observation WHERE beach_id = ? ORDER BY ... LIMIT ? OFFSET ?
    Page<SeaObservation> findByBeachId(Long beachId, Pageable pageable);

    // 해변을 삭제할 때 그 해변의 관측 기록을 먼저 삭제 (FK 때문에)
    void deleteByBeachId(Long beachId);

    // 수집기가 같은 데이터를 다시 저장하지 않도록 확인
    boolean existsByBeachIdAndObservedAtAndSource(Long beachId, LocalDateTime observedAt, Source source);

    // 해변·출처별로 기간 안에 이미 저장된 관측 시각 (수집기가 행마다 조회하지 않고 한 번에 중복 확인)
    @Query("SELECT o.observedAt FROM SeaObservation o WHERE o.beach.id = :beachId AND o.source = :source"
            + " AND o.observedAt >= :from AND o.observedAt < :to")
    List<LocalDateTime> findObservedAts(@Param("beachId") Long beachId, @Param("source") Source source,
                                        @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // 출처별 가장 최근 관측 1건 (수집기가 어느 날짜부터 다시 받을지 정할 때)
    // SELECT * FROM sea_observation WHERE source = ? ORDER BY observed_at DESC LIMIT 1
    Optional<SeaObservation> findTopBySourceOrderByObservedAtDesc(Source source);
}
