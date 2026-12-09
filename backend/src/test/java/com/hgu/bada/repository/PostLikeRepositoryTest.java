package com.hgu.bada.repository;

import com.hgu.bada.entity.*;
import com.hgu.bada.service.PostService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class PostLikeRepositoryTest {

    @Autowired
    private PostLikeRepository postLikeRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private BeachRepository beachRepository;

    @Autowired
    private PostService postService;

    // 테스트용 회원 생성
    private Member createMember() {

        return memberRepository.save(
                Member.social(
                        AuthProvider.GOOGLE,
                        UUID.randomUUID().toString(),
                        "테스트 회원",
                        null
                )
        );
    }

    // 테스트용 해변 생성
    private Beach createBeach() {

        return beachRepository.save(
                new Beach(
                        "테스트-" + UUID.randomUUID(),
                        Region.BUK,
                        null,
                        null,
                        null,
                        null,
                        "좋아요 테스트 해변"
                )
        );
    }

    // 테스트용 게시물 생성
    private Post createPost(Member member) {

        return postRepository.save(
                new Post(
                        member,
                        createBeach(),
                        "오늘의 바다"
                )
        );
    }

    // 1. 좋아요 등록 및 조회
    @Test
    void saveAndFindLike() {

        Member member = createMember();
        Post post = createPost(member);

        PostLike like = postLikeRepository.saveAndFlush(
                new PostLike(member, post)
        );

        PostLike found = postLikeRepository
                .findByMemberIdAndPostId(
                        member.getId(),
                        post.getId()
                )
                .orElseThrow();

        assertEquals(like.getId(), found.getId());

        assertNotNull(found.getCreatedAt());
    }

    // 2. 좋아요 개수 조회
    @Test
    void countLikes() {

        Member member1 = createMember();
        Member member2 = createMember();

        Post post = createPost(member1);

        postLikeRepository.save(
                new PostLike(member1, post)
        );

        postLikeRepository.saveAndFlush(
                new PostLike(member2, post)
        );

        assertEquals(
                2L,
                postLikeRepository.countByPostId(
                        post.getId()
                )
        );
    }

    // 3. 회원별 좋아요 등록 여부
    @Test
    void existsLike() {

        Member member1 = createMember();
        Member member2 = createMember();

        Post post = createPost(member1);

        postLikeRepository.saveAndFlush(
                new PostLike(member1, post)
        );

        assertTrue(
                postLikeRepository
                        .existsByMemberIdAndPostId(
                                member1.getId(),
                                post.getId()
                        )
        );

        assertFalse(
                postLikeRepository
                        .existsByMemberIdAndPostId(
                                member2.getId(),
                                post.getId()
                        )
        );
    }

    // 4. 중복 좋아요 방지
    @Test
    void preventDuplicateLike() {

        Member member = createMember();
        Post post = createPost(member);

        postLikeRepository.saveAndFlush(
                new PostLike(member, post)
        );

        assertThrows(
                DataIntegrityViolationException.class,
                () -> postLikeRepository.saveAndFlush(
                        new PostLike(member, post)
                )
        );
    }

    // 5. 좋아요 취소
    @Test
    void deleteLike() {

        Member member = createMember();
        Post post = createPost(member);

        PostLike like = postLikeRepository.saveAndFlush(
                new PostLike(member, post)
        );

        postLikeRepository.delete(like);
        postLikeRepository.flush();

        assertEquals(
                0L,
                postLikeRepository.countByPostId(
                        post.getId()
                )
        );
    }

    // 6. 게시물 삭제 시 관련 좋아요 삭제
    @Test
    void deleteLikesWithPost() {

        Member member1 = createMember();
        Member member2 = createMember();

        Post post = createPost(member1);

        postLikeRepository.save(
                new PostLike(member1, post)
        );

        postLikeRepository.saveAndFlush(
                new PostLike(member2, post)
        );

        Long postId = post.getId();

        postService.delete(member1.getId(), postId);
        postRepository.flush();

        assertEquals(
                0L,
                postLikeRepository.countByPostId(postId)
        );

        assertFalse(
                postRepository.existsById(postId)
        );
    }
}