package com.hgu.bada.repository;

import com.hgu.bada.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository
        extends JpaRepository<Favorite, Long> {

    // 사용자의 즐겨찾기 목록을 최신순으로 조회
    List<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId);

    // 동일한 해변이 이미 등록되어 있는지 확인
    boolean existsByUserIdAndBeachId(Long userId, Long beachId);

    // 해당 사용자가 등록한 즐겨찾기인지 확인
    Optional<Favorite> findByIdAndUserId(Long id, Long userId);

    // 해변 삭제 시 관련 즐겨찾기 삭제
    void deleteByBeachId(Long beachId);
}
