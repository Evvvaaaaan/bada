package com.hgu.bada.service;

import com.hgu.bada.repository.PostCommentRepository;
import com.hgu.bada.repository.PostLikeRepository;
import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostRequest;
import com.hgu.bada.dto.PostResponse;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.repository.BeachRepository;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.repository.PostRepository;
import com.hgu.bada.repository.PostMediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PostService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final PostMediaRepository postMediaRepository;
    private final MemberRepository memberRepository;
    private final BeachRepository beachRepository;
    private final PostLikeRepository postLikeRepository;

    // 게시물 등록
    @Transactional
    public PostResponse create(Long memberId, PostRequest request) {

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> ApiException.notFound(
                        "MEMBER_NOT_FOUND",
                        "회원을 찾을 수 없습니다."
                ));

        Beach beach = beachRepository.findById(request.beachId())
                .orElseThrow(() -> ApiException.notFound(
                        "BEACH_NOT_FOUND",
                        "해변을 찾을 수 없습니다."
                ));

        Post post = new Post(member, beach, request.content());

        return PostResponse.from(postRepository.save(post));
    }

    // 전체, 해변별, 회원별 게시물 조회
    public Page<PostResponse> findAll(
            Long beachId, Long memberId, Pageable pageable) {

        if (beachId != null && memberId != null) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_FILTER",
                    "해변과 회원 필터는 하나만 선택할 수 있습니다."
            );
        }

        if (beachId != null) {
            return postRepository
                    .findByBeachIdOrderByCreatedAtDescIdDesc(
                            beachId, pageable)
                    .map(PostResponse::from);
        }

        if (memberId != null) {
            return postRepository
                    .findByMemberIdOrderByCreatedAtDescIdDesc(
                            memberId, pageable)
                    .map(PostResponse::from);
        }

        return postRepository
                .findAllByOrderByCreatedAtDescIdDesc(pageable)
                .map(PostResponse::from);
    }

    // 게시물 상세 조회
    public PostResponse findById(Long id) {
        return PostResponse.from(getPost(id));
    }

    // 게시물 수정
    @Transactional
    public PostResponse update(
            Long memberId, Long id, PostRequest request) {

        Post post = getPost(id);

        validateOwner(post, memberId);

        if (!post.getBeach().getId().equals(request.beachId())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "BEACH_CHANGE_NOT_ALLOWED",
                    "게시물의 해변은 변경할 수 없습니다."
            );
        }

        post.update(request.content());

        postRepository.flush();

        return PostResponse.from(post);
    }

    // 게시물 삭제
    @Transactional
    public void delete(Long memberId, Long id) {

        Post post = getPost(id);

        validateOwner(post, memberId);

        // 관련 대댓글 삭제
        postCommentRepository.deleteRepliesByPostId(id);

        // 관련 일반 댓글 삭제
        postCommentRepository.deleteRootCommentsByPostId(id);
        postCommentRepository.flush();

        // 관련 좋아요 삭제
        postLikeRepository.deleteByPostId(id);
        postLikeRepository.flush();

        // 관련 사진 삭제
        postMediaRepository.deleteByPostId(id);
        postMediaRepository.flush();

        // 게시물 삭제
        postRepository.deleteById(id);
    }

    // 게시물 존재 여부 확인
    private Post getPost(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound(
                        "POST_NOT_FOUND",
                        "게시물을 찾을 수 없습니다."
                ));
    }

    // 게시물 작성자 확인
    private void validateOwner(Post post, Long memberId) {

        if (!post.getMember().getId().equals(memberId)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "POST_ACCESS_DENIED",
                    "작성자만 수정하거나 삭제할 수 있습니다."
            );
        }
    }
}