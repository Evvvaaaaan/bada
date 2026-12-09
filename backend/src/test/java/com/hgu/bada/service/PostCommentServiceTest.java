package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostCommentRequest;
import com.hgu.bada.entity.*;
import com.hgu.bada.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PostCommentServiceTest {

    @Mock
    private PostCommentRepository postCommentRepository;

    @Mock
    private PostRepository postRepository;

    @Mock
    private MemberRepository memberRepository;

    @InjectMocks
    private PostCommentService postCommentService;

    private static final Long POST_ID = 28L;
    private static final Long MEMBER_ID = 16L;
    private static final Long COMMENT_ID = 33L;

    // 댓글 조회
    @Test
    void findComments() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(postCommentRepository
                .findByPostIdOrderByCreatedAtAscIdAsc(POST_ID))
                .thenReturn(List.of());

        assertTrue(
                postCommentService.findAll(POST_ID).isEmpty()
        );
    }

    // 일반 댓글 등록
    @Test
    void createComment() {

        Post post = mock(Post.class);
        Member member = mock(Member.class);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(member));

        when(postCommentRepository.save(any(PostComment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var result = postCommentService.create(
                MEMBER_ID,
                POST_ID,
                new PostCommentRequest("예쁘네요", null)
        );

        assertEquals("예쁘네요", result.content());
        assertNull(result.parentId());
        assertFalse(result.deleted());
    }

    // 대댓글 등록
    @Test
    void createReply() {

        Post post = mock(Post.class);
        Member member = mock(Member.class);
        PostComment parent = mock(PostComment.class);

        when(parent.getId()).thenReturn(COMMENT_ID);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(member));

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.of(parent));

        when(postCommentRepository.save(any(PostComment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var result = postCommentService.create(
                MEMBER_ID,
                POST_ID,
                new PostCommentRequest("감사합니다", COMMENT_ID)
        );

        assertEquals(COMMENT_ID, result.parentId());
        assertEquals("감사합니다", result.content());
    }

    // 2단계 대댓글 제한
    @Test
    void rejectNestedReply() {

        PostComment parent = mock(PostComment.class);

        when(parent.getParent())
                .thenReturn(mock(PostComment.class));

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(mock(Member.class)));

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.of(parent));

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postCommentService.create(
                        MEMBER_ID,
                        POST_ID,
                        new PostCommentRequest("중첩 답글", COMMENT_ID)
                )
        );

        assertEquals(
                "REPLY_DEPTH_EXCEEDED",
                exception.getCode()
        );

        verify(postCommentRepository, never())
                .save(any(PostComment.class));
    }

    // 댓글 수정
    @Test
    void updateComment() {

        Member member = mock(Member.class);

        when(member.getId()).thenReturn(MEMBER_ID);

        PostComment comment = new PostComment(
                member,
                mock(Post.class),
                null,
                "기존 댓글"
        );

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.of(comment));

        var result = postCommentService.update(
                MEMBER_ID,
                POST_ID,
                COMMENT_ID,
                new PostCommentRequest("수정된 댓글", null)
        );

        assertEquals("수정된 댓글", result.content());
        assertNotNull(result.updatedAt());
    }

    // 다른 회원의 댓글 수정 제한
    @Test
    void rejectOtherMemberUpdate() {

        Member member = mock(Member.class);

        when(member.getId()).thenReturn(99L);

        PostComment comment = new PostComment(
                member,
                mock(Post.class),
                null,
                "기존 댓글"
        );

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.of(comment));

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postCommentService.update(
                        MEMBER_ID,
                        POST_ID,
                        COMMENT_ID,
                        new PostCommentRequest("수정 시도", null)
                )
        );

        assertEquals(
                HttpStatus.FORBIDDEN,
                exception.getStatus()
        );
    }

    // 논리적 삭제
    @Test
    void softDeleteComment() {

        Member member = mock(Member.class);

        when(member.getId()).thenReturn(MEMBER_ID);

        PostComment comment = new PostComment(
                member,
                mock(Post.class),
                null,
                "삭제 테스트"
        );

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.of(comment));

        postCommentService.delete(
                MEMBER_ID, POST_ID, COMMENT_ID
        );

        assertTrue(comment.isDeleted());

        assertEquals(
                "삭제된 댓글입니다.",
                comment.getContent()
        );
    }

    // 비로그인 댓글 등록 제한
    @Test
    void rejectGuestComment() {

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postCommentService.create(
                        null,
                        POST_ID,
                        new PostCommentRequest("댓글", null)
                )
        );

        assertEquals(
                HttpStatus.UNAUTHORIZED,
                exception.getStatus()
        );
    }

    // 다른 게시물의 댓글 참조 제한
    @Test
    void rejectInvalidParent() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(mock(Member.class)));

        when(postCommentRepository.findByIdAndPostId(
                COMMENT_ID, POST_ID))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postCommentService.create(
                        MEMBER_ID,
                        POST_ID,
                        new PostCommentRequest("답글", COMMENT_ID)
                )
        );

        assertEquals(
                "COMMENT_NOT_FOUND",
                exception.getCode()
        );
    }
}