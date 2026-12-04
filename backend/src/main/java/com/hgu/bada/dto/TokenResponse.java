package com.hgu.bada.dto;

public record TokenResponse(String accessToken, String tokenType, long expiresIn, MemberResponse member) {
}
