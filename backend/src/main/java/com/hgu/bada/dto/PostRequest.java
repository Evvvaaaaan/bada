package com.hgu.bada.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PostRequest(

        @NotNull(message = "해변 번호는 필수입니다.")
        @Positive(message = "해변 번호는 양수여야 합니다.")
        Long beachId,

        @NotBlank(message = "게시물 내용을 입력해주세요.")
        @Size(max = 1000, message = "게시물은 1000자 이하여야 합니다.")
        String content

) {
}