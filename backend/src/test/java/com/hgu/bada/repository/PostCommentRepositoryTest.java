package com.hgu.bada.repository;

import com.hgu.bada.entity.*;
import com.hgu.bada.service.PostService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class PostCommentRepositoryTest {

    @Autowired
    private PostCommentRepository postCommentRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private BeachRepository beachRepository;

    @Autowired
    private PostService postService;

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

    private Post createPost(Member member) {

        Beach beach = beachRepository.save(
                new Beach(
                        "테스트-" + UUID.randomUUID(),
                        Region.BUK,
                        null,
                        null,
                        null,
                        null,
                        "댓글 테스트 해변"
                )
        );

        return postRepository.save(
                new Post(member, beach, "오늘의 바다")
        );
    }

    // 1. 일반 댓글 등록
    @Test
    void saveComment() {

        Member member = createMember();
        Post post = createPost(member);

        PostComment comment =
                postCommentRepository.saveAndFlush(
                        new PostComment(
                                member, post, null,
                                "바다가 아름답네요."
                        )
                );

        assertNotNull(comment.getId());
        assertNull(comment.getParent());
        assertFalse(comment.isDeleted());

        assertEquals(
                "바다가 아름답네요.",
                comment.getContent()
        );
    }

    // 2. 대댓글 등록
    @Test
    void saveReply() {

        Member member = createMember();
        Post post = createPost(member);

        PostComment parent =
                postCommentRepository.save(
                        new PostComment(
                                member, post, null,
                                "첫 번째 댓글"
                        )
                );

        PostComment reply =
                postCommentRepository.saveAndFlush(
                        new PostComment(
                                member, post, parent,
                                "첫 번째 대댓글"
                        )
                );

        assertEquals(
                parent.getId(),
                reply.getParent().getId()
        );

        assertEquals(
                1,
                postCommentRepository
                        .findByParentIdOrderByCreatedAtAsc(
                                parent.getId()
                        ).size()
        );
    }

    // 3. 댓글 개수 조회
    @Test
    void countComments() {

        Member member = createMember();
        Post post = createPost(member);

        PostComment parent =
                postCommentRepository.save(
                        new PostComment(
                                member, post, null, "댓글"
                        )
                );

        postCommentRepository.saveAndFlush(
                new PostComment(
                        member, post, parent, "대댓글"
                )
        );

        assertEquals(
                2L,
                postCommentRepository
                        .countByPostIdAndDeletedFalse(
                                post.getId()
                        )
        );

        assertEquals(
                1,
                postCommentRepository
                        .findByPostIdAndParentIsNullOrderByCreatedAtAsc(
                                post.getId()
                        ).size()
        );
    }

    // 4. 댓글 수정
    @Test
    void updateComment() {

        Member member = createMember();
        Post post = createPost(member);

        PostComment comment =
                postCommentRepository.save(
                        new PostComment(
                                member, post, null,
                                "기존 댓글"
                        )
                );

        comment.update("수정된 댓글");
        postCommentRepository.flush();

        var found = postCommentRepository
                .findByIdAndPostId(
                        comment.getId(), post.getId()
                )
                .orElseThrow();

        assertEquals(
                "수정된 댓글", found.getContent()
        );

        assertNotNull(found.getUpdatedAt());
    }

    // 5. 부모 댓글 삭제 시 대댓글 유지
    @Test
    void softDeleteParent() {

        Member member = createMember();
        Member replyMember = createMember();

        Post post = createPost(member);

        PostComment parent =
                postCommentRepository.save(
                        new PostComment(
                                member, post, null, "댓글"
                        )
                );

        postCommentRepository.save(
                new PostComment(
                        replyMember, post, parent, "대댓글"
                )
        );

        parent.softDelete();
        postCommentRepository.flush();

        assertTrue(parent.isDeleted());

        assertEquals(
                "삭제된 댓글입니다.",
                parent.getContent()
        );

        assertEquals(
                1,
                postCommentRepository
                        .findByParentIdOrderByCreatedAtAsc(
                                parent.getId()
                        ).size()
        );

        assertEquals(
                1L,
                postCommentRepository
                        .countByPostIdAndDeletedFalse(
                                post.getId()
                        )
        );
    }

    // 6. 게시물 삭제 시 댓글 및 대댓글 정리
    @Test
    void deleteCommentsWithPost() {

        Member member = createMember();
        Post post = createPost(member);

        PostComment parent =
                postCommentRepository.save(
                        new PostComment(
                                member, post, null, "댓글"
                        )
                );

        postCommentRepository.saveAndFlush(
                new PostComment(
                        member, post, parent, "대댓글"
                )
        );

        Long postId = post.getId();

        postService.delete(member.getId(), postId);
        postRepository.flush();

        assertTrue(
                postCommentRepository
                        .findByPostIdOrderByCreatedAtAscIdAsc(
                                postId
                        ).isEmpty()
        );

        assertFalse(postRepository.existsById(postId));
    }
}