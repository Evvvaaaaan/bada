package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostCommentRequest;
import com.hgu.bada.dto.PostCommentResponse;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.entity.PostComment;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.repository.PostRepository;
import com.hgu.bada.repository.PostCommentRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PostCommentService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final MemberRepository memberRepository;

    // 댓글 및 대댓글 조회
    public List<PostCommentResponse> findAll(Long postId) {

        getPost(postId);

        return postCommentRepository
                .findByPostIdOrderByCreatedAtAscIdAsc(postId)
                .stream()
                .map(PostCommentResponse::from)
                .toList();
    }

    // 댓글 및 대댓글 등록
    @Transactional
    public PostCommentResponse create(
            Long memberId,
            Long postId,
            PostCommentRequest request
    ) {

        validateLogin(memberId);

        Post post = getPost(postId);

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> ApiException.notFound(
                        "MEMBER_NOT_FOUND",
                        "회원을 찾을 수 없습니다."
                ));

        PostComment parent = null;

        if (request.parentId() != null) {

            parent = getComment(
                    postId,
                    request.parentId()
            );

            // 대댓글의 대댓글은 제한
            if (parent.getParent() != null) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "REPLY_DEPTH_EXCEEDED",
                        "대댓글에는 답글을 작성할 수 없습니다."
                );
            }

            if (parent.isDeleted()) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "COMMENT_DELETED",
                        "삭제된 댓글에는 답글을 작성할 수 없습니다."
                );
            }
        }

        PostComment comment = new PostComment(
                member,
                post,
                parent,
                request.content().trim()
        );

        return PostCommentResponse.from(
                postCommentRepository.save(comment)
        );
    }

    // 댓글 수정
    @Transactional
    public PostCommentResponse update(
            Long memberId,
            Long postId,
            Long commentId,
            PostCommentRequest request
    ) {

        validateLogin(memberId);

        PostComment comment =
                getComment(postId, commentId);

        validateOwner(comment, memberId);
        validateNotDeleted(comment);

        Long originalParentId =
                comment.getParent() == null
                        ? null
                        : comment.getParent().getId();

        if (!java.util.Objects.equals(
                originalParentId,
                request.parentId()
        )) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "PARENT_CHANGE_NOT_ALLOWED",
                    "부모 댓글은 변경할 수 없습니다."
            );
        }

        comment.update(request.content().trim());

        postCommentRepository.flush();

        return PostCommentResponse.from(comment);
    }

    // 댓글 삭제
    @Transactional
    public void delete(
            Long memberId,
            Long postId,
            Long commentId
    ) {

        validateLogin(memberId);

        PostComment comment =
                getComment(postId, commentId);

        validateOwner(comment, memberId);

        if (!comment.isDeleted()) {
            comment.softDelete();
        }
    }

    // 게시물 존재 확인
    private Post getPost(Long postId) {

        return postRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound(
                        "POST_NOT_FOUND",
                        "게시물을 찾을 수 없습니다."
                ));
    }

    // 게시물에 속한 댓글인지 확인
    private PostComment getComment(
            Long postId,
            Long commentId
    ) {

        return postCommentRepository
                .findByIdAndPostId(commentId, postId)
                .orElseThrow(() -> ApiException.notFound(
                        "COMMENT_NOT_FOUND",
                        "댓글을 찾을 수 없습니다."
                ));
    }

    // 로그인 확인
    private void validateLogin(Long memberId) {

        if (memberId == null) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "로그인이 필요합니다."
            );
        }
    }

    // 작성자 확인
    private void validateOwner(
            PostComment comment,
            Long memberId
    ) {

        if (!comment.getMember().getId().equals(memberId)) {

            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "COMMENT_ACCESS_DENIED",
                    "작성자만 수정하거나 삭제할 수 있습니다."
            );
        }
    }

    private void validateNotDeleted(
            PostComment comment
    ) {

        if (comment.isDeleted()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "COMMENT_DELETED",
                    "이미 삭제된 댓글입니다."
            );
        }
    }
}