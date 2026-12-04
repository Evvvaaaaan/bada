
package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.FavoriteRequest;
import com.hgu.bada.dto.FavoriteResponse;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.Favorite;
import com.hgu.bada.repository.BeachRepository;
import com.hgu.bada.repository.FavoriteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final BeachRepository beachRepository;

    // 로그인 구현 전 사용하는 테스트용 사용자 ID
    private static final Long TEST_USER_ID = 1L;

    // 즐겨찾기 등록
    @Transactional
    public FavoriteResponse create(FavoriteRequest request) {

        Beach beach = beachRepository.findById(request.beachId())
                .orElseThrow(() -> ApiException.notFound(
                        "BEACH_NOT_FOUND",
                        "해변을 찾을 수 없습니다."
                ));

        if (favoriteRepository.existsByUserIdAndBeachId(
                TEST_USER_ID, beach.getId())) {

            throw ApiException.conflict(
                    "DUPLICATE_FAVORITE",
                    "이미 등록된 즐겨찾기입니다."
            );
        }

        Favorite favorite = new Favorite(TEST_USER_ID, beach);

        Favorite saved = favoriteRepository.save(favorite);

        return FavoriteResponse.from(saved);
    }

    // 즐겨찾기 목록 조회
    public List<FavoriteResponse> findAll() {

        return favoriteRepository
                .findByUserIdOrderByCreatedAtDesc(TEST_USER_ID)
                .stream()
                .map(FavoriteResponse::from)
                .toList();
    }

    // 즐겨찾기 삭제
    @Transactional
    public void delete(Long id) {

        Favorite favorite = favoriteRepository
                .findByIdAndUserId(id, TEST_USER_ID)
                .orElseThrow(() -> ApiException.notFound(
                        "FAVORITE_NOT_FOUND",
                        "즐겨찾기를 찾을 수 없습니다."
                ));

        favoriteRepository.delete(favorite);
    }
}
