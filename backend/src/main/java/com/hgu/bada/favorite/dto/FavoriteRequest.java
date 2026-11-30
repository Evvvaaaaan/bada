package com.hgu.bada.favorite.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record FavoriteRequest(

        @NotNull(message = "해변 번호는 필수입니다.")
        @Min(value = 1, message = "해변 번호는 1 이상이어야 합니다.")
        Long beachId

) {
}