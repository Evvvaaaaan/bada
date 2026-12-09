package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostLikeResponse;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.entity.PostLike;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.repository.PostRepository;
import com.hgu.bada.repository.PostLikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PostLikeService {

    private final PostLikeRepository postLikeRepository;
    private final PostRepository postRepository;
    private final MemberRepository memberRepository;

    // 좋아요 조회
    public PostLikeResponse findLikes(
            Long memberId, Long postId) {

        getPost(postId);

        return createResponse(memberId, postId);
    }

    // 좋아요 등록
    @Transactional
    public PostLikeResponse addLike(
            Long memberId, Long postId) {

        validateLogin(memberId);

        Post post = getPost(postId);

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> ApiException.notFound(
                        "MEMBER_NOT_FOUND",
                        "회원을 찾을 수 없습니다."
                ));

        if (postLikeRepository.existsByMemberIdAndPostId(
                memberId, postId)) {

            return createResponse(memberId, postId);
        }

        try {
            postLikeRepository.saveAndFlush(
                    new PostLike(member, post)
            );
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "LIKE_CONFLICT",
                    "좋아요 상태가 변경되었습니다. 다시 시도해주세요."
            );
        }

        return createResponse(memberId, postId);
    }

    // 좋아요 취소
    @Transactional
    public PostLikeResponse removeLike(
            Long memberId, Long postId) {

        validateLogin(memberId);

        getPost(postId);

        postLikeRepository
                .findByMemberIdAndPostId(memberId, postId)
                .ifPresent(like -> {
                    postLikeRepository.delete(like);
                    postLikeRepository.flush();
                });

        return createResponse(memberId, postId);
    }

    // 응답 DTO 생성
    private PostLikeResponse createResponse(
            Long memberId, Long postId) {

        long count =
                postLikeRepository.countByPostId(postId);

        boolean liked = memberId != null
                && postLikeRepository.existsByMemberIdAndPostId(
                memberId, postId
        );

        return new PostLikeResponse(
                postId, count, liked
        );
    }

    // 게시물 존재 여부 확인
    private Post getPost(Long postId) {

        return postRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound(
                        "POST_NOT_FOUND",
                        "게시물을 찾을 수 없습니다."
                ));
    }

    // 로그인 여부 확인
    private void validateLogin(Long memberId) {

        if (memberId == null) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "로그인이 필요합니다."
            );
        }
    }
}