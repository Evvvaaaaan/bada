package com.hgu.bada.controller;

import com.hgu.bada.common.PageResponse;
import com.hgu.bada.dto.AdminMemberResponse;
import com.hgu.bada.dto.LoginHistoryResponse;
import com.hgu.bada.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Admin", description = "회원 관리 - 관리자 전용 (회원 목록, 로그인 내역)")
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @Operation(summary = "회원 목록",
            description = "가입 방식, 마지막 로그인, 로그인 횟수 포함. 정렬 예: sort=lastLoginAt,desc / sort=loginCount,desc / sort=createdAt,desc")
    @GetMapping("/members")
    public PageResponse<AdminMemberResponse> members(
            @PageableDefault(size = 20, sort = "lastLoginAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminService.members(pageable);
    }

    @Operation(summary = "로그인 내역 (최신순)", description = "memberId를 주면 그 회원의 내역만")
    @GetMapping("/login-history")
    public PageResponse<LoginHistoryResponse> loginHistory(
            @RequestParam(required = false) Long memberId,
            @PageableDefault(size = 20, sort = "loggedInAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminService.loginHistory(memberId, pageable);
    }
}
