package com.hgu.bada.service;

import com.hgu.bada.repository.PostCommentRepository;
import com.hgu.bada.repository.PostLikeRepository;
import com.hgu.bada.common.ApiException;
import com.hgu.bada.dto.PostRequest;
import com.hgu.bada.entity.Beach;
import com.hgu.bada.entity.Member;
import com.hgu.bada.entity.Post;
import com.hgu.bada.repository.BeachRepository;
import com.hgu.bada.repository.MemberRepository;
import com.hgu.bada.repository.PostRepository;
import com.hgu.bada.repository.PostMediaRepository;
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
class PostServiceTest {

    @Mock
    private PostLikeRepository postLikeRepository;

    @Mock
    private PostRepository postRepository;

    @Mock
    private PostMediaRepository postMediaRepository;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private BeachRepository beachRepository;

    @Mock
    private PostCommentRepository postCommentRepository;

    @InjectMocks
    private PostService postService;

    @Test
    void createPost() {
        Member member = mock(Member.class);
        Beach beach = mock(Beach.class);

        when(memberRepository.findById(16L))
                .thenReturn(Optional.of(member));

        when(beachRepository.findById(2L))
                .thenReturn(Optional.of(beach));

        when(postRepository.save(any(Post.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PostRequest request = new PostRequest(2L, "오늘의 바다");

        var response = postService.create(16L, request);

        assertEquals("오늘의 바다", response.content());
        verify(postRepository).save(any(Post.class));
    }

    @Test
    void postNotFound() {
        when(postRepository.findById(19L))
                .thenReturn(Optional.empty());

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postService.findById(19L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatus());
        assertEquals("POST_NOT_FOUND", exception.getCode());
    }

    @Test
    void updateByOtherMember() {
        Member member = mock(Member.class);
        Beach beach = mock(Beach.class);

        when(member.getId()).thenReturn(16L);

        Post post = new Post(member, beach, "기존 게시물");

        when(postRepository.findById(19L))
                .thenReturn(Optional.of(post));

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postService.update(
                        17L, 19L,
                        new PostRequest(2L, "수정 시도"))
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatus());
        assertEquals("기존 게시물", post.getContent());
        verify(postRepository, never()).flush();
    }

    @Test
    void deleteByOtherMember() {
        Member member = mock(Member.class);

        when(member.getId()).thenReturn(16L);

        Post post = new Post(member, mock(Beach.class), "테스트");

        when(postRepository.findById(19L))
                .thenReturn(Optional.of(post));

        ApiException exception = assertThrows(
                ApiException.class,
                () -> postService.delete(17L, 19L)
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatus());

        verify(postRepository, never()).delete(any(Post.class));
        verifyNoInteractions(postMediaRepository);
        verifyNoInteractions(postLikeRepository);
        verifyNoInteractions(postCommentRepository);
        verify(postRepository, never()).deleteById(anyLong());
    }

    @Test
    void deleteByOwner() {

        Member member = mock(Member.class);

        when(member.getId()).thenReturn(16L);

        Post post = new Post(
                member,
                mock(Beach.class),
                "삭제 테스트"
        );

        when(postRepository.findById(19L))
                .thenReturn(Optional.of(post));

        postService.delete(16L, 19L);

        var order = inOrder(
                postCommentRepository,
                postLikeRepository,
                postMediaRepository,
                postRepository
        );

        order.verify(postCommentRepository)
                .deleteRepliesByPostId(19L);

        order.verify(postCommentRepository)
                .deleteRootCommentsByPostId(19L);

        order.verify(postCommentRepository).flush();

        order.verify(postLikeRepository)
                .deleteByPostId(19L);

        order.verify(postLikeRepository).flush();

        order.verify(postMediaRepository)
                .deleteByPostId(19L);

        order.verify(postMediaRepository).flush();

        order.verify(postRepository).deleteById(19L);
    }
}