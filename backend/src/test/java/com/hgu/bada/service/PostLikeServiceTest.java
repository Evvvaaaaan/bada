package com.hgu.bada.service;

import com.hgu.bada.common.ApiException;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.entity.PostLike;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.repository.PostRepository;
import com.hgu.bada.repository.PostLikeRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PostLikeServiceTest {

    @Mock
    private PostLikeRepository postLikeRepository;

    @Mock
    private PostRepository postRepository;

    @Mock
    private MemberRepository memberRepository;

    @InjectMocks
    private PostLikeService postLikeService;

    private static final Long MEMBER_ID = 1L;
    private static final Long POST_ID = 28L;

    // 1. 비로그인 좋아요 조회
    @Test
    void findLikesWithoutLogin() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(postLikeRepository.countByPostId(POST_ID))
                .thenReturn(3L);

        var result =
                postLikeService.findLikes(null, POST_ID);

        assertEquals(3L, result.likeCount());
        assertFalse(result.liked());
    }

    // 2. 로그인 회원 좋아요 조회
    @Test
    void findLikesWithLogin() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(postLikeRepository.countByPostId(POST_ID))
                .thenReturn(1L);

        when(postLikeRepository.existsByMemberIdAndPostId(
                MEMBER_ID, POST_ID))
                .thenReturn(true);

        var result = postLikeService.findLikes(
                MEMBER_ID, POST_ID
        );

        assertEquals(1L, result.likeCount());
        assertTrue(result.liked());
    }

    // 3. 좋아요 등록
    @Test
    void addLikeSuccess() {

        Post post = mock(Post.class);
        Member member = mock(Member.class);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(post));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(member));

        when(postLikeRepository.existsByMemberIdAndPostId(
                MEMBER_ID, POST_ID))
                .thenReturn(false, true);

        when(postLikeRepository.countByPostId(POST_ID))
                .thenReturn(1L);

        var result = postLikeService.addLike(
                MEMBER_ID, POST_ID
        );

        assertTrue(result.liked());
        assertEquals(1L, result.likeCount());

        verify(postLikeRepository)
                .saveAndFlush(any(PostLike.class));
    }

    // 4. 중복 좋아요 방지
    @Test
    void preventDuplicateLike() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(memberRepository.findById(MEMBER_ID))
                .thenReturn(Optional.of(mock(Member.class)));

        when(postLikeRepository.existsByMemberIdAndPostId(
                MEMBER_ID, POST_ID))
                .thenReturn(true);

        when(postLikeRepository.countByPostId(POST_ID))
                .thenReturn(1L);

        var result = postLikeService.addLike(
                MEMBER_ID, POST_ID
        );

        assertTrue(result.liked());
        assertEquals(1L, result.likeCount());

        verify(postLikeRepository, never())
                .saveAndFlush(any(PostLike.class));
    }

    // 5. 좋아요 취소
    @Test
    void removeLikeSuccess() {

        PostLike like = mock(PostLike.class);

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.of(mock(Post.class)));

        when(postLikeRepository.findByMemberIdAndPostId(
                MEMBER_ID, POST_ID))
                .thenReturn(Optional.of(like));

        var result = postLikeService.removeLike(
                MEMBER_ID, POST_ID
        );

        assertFalse(result.liked());
        assertEquals(0L, result.likeCount());

        verify(postLikeRepository).delete(like);
    }

    // 6. 비로그인 등록 제한
    @Test
    void addLikeUnauthorized() {

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postLikeService.addLike(null, POST_ID)
        );

        assertEquals(
                HttpStatus.UNAUTHORIZED,
                exception.getStatus()
        );
    }

    // 7. 존재하지 않는 게시물
    @Test
    void postNotFound() {

        when(postRepository.findById(POST_ID))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postLikeService.findLikes(
                        MEMBER_ID, POST_ID
                )
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatus()
        );

        assertEquals(
                "POST_NOT_FOUND",
                exception.getCode()
        );
    }
}