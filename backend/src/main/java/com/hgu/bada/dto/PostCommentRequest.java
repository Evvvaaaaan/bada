package com.hgu.bada.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PostCommentRequest(

        @NotBlank(message = "댓글 내용을 입력해주세요.")
        @Size(max = 500, message = "댓글은 500자 이하여야 합니다.")
        String content,

        @Positive(message = "부모 댓글 번호는 양수여야 합니다.")
        Long parentId

) {
}