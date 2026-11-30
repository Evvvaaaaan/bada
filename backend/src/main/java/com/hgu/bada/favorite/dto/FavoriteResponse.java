package com.hgu.bada.favorite.dto;

import com.hgu.bada.beach.Region;
import com.hgu.bada.favorite.Favorite;

import java.time.LocalDateTime;

public record FavoriteResponse(
        Long id,
        Long beachId,
        String beachName,
        Region region,
        LocalDateTime createdAt
) {

    public static FavoriteResponse from(Favorite favorite) {
        return new FavoriteResponse(
                favorite.getId(),
                favorite.getBeach().getId(),
                favorite.getBeach().getName(),
                favorite.getBeach().getRegion(),
                favorite.getCreatedAt()
        );
    }
}