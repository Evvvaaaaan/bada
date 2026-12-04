package com.hgu.bada.service;

import com.hgu.bada.common.PageResponse;
import com.hgu.bada.dto.AdminMemberResponse;
import com.hgu.bada.dto.LoginHistoryResponse;
import com.hgu.bada.repository.LoginHistoryRepository;
import com.hgu.bada.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// 관리자 회원 관리: 회원 목록과 로그인 내역 조회
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final MemberRepository memberRepository;
    private final LoginHistoryRepository loginHistoryRepository;

    public PageResponse<AdminMemberResponse> members(Pageable pageable) {
        return PageResponse.from(memberRepository.findAll(pageable).map(AdminMemberResponse::from));
    }

    // memberId가 있으면 그 회원의 내역만
    public PageResponse<LoginHistoryResponse> loginHistory(Long memberId, Pageable pageable) {
        var page = memberId == null
                ? loginHistoryRepository.findAll(pageable)
                : loginHistoryRepository.findByMemberId(memberId, pageable);
        return PageResponse.from(page.map(LoginHistoryResponse::from));
    }
}
