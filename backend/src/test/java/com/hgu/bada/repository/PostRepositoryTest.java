package com.hgu.bada.repository;

import com.hgu.bada.entity.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class PostRepositoryTest {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private PostMediaRepository postMediaRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private BeachRepository beachRepository;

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

    private Beach createBeach() {
        return beachRepository.save(
                new Beach(
                        "테스트-" + UUID.randomUUID().toString(),
                        Region.BUK,
                        null,
                        null,
                        null,
                        null,
                        "SNS 테스트 해변"
                )
        );
    }

    // 게시물 저장 및 조회 테스트
    @Test
    void saveAndFindPost() {
        Member member = createMember();
        Beach beach = createBeach();

        Post post = postRepository.save(
                new Post(member, beach, "오늘의 바다")
        );

        Post found = postRepository.findById(post.getId())
                .orElseThrow();

        assertEquals("오늘의 바다", found.getContent());
        assertEquals(member.getId(), found.getMember().getId());
        assertEquals(beach.getId(), found.getBeach().getId());
        assertNotNull(found.getCreatedAt());
    }

    // 해변별 게시물 조회 및 페이지네이션 테스트
    @Test
    void findPostsByBeach() {
        Member member = createMember();
        Beach beach = createBeach();

        postRepository.save(new Post(member, beach, "첫 번째 게시물"));
        postRepository.save(new Post(member, beach, "두 번째 게시물"));

        var result =
                postRepository.findByBeachIdOrderByCreatedAtDescIdDesc(
                        beach.getId(), PageRequest.of(0, 1)
                );

        assertEquals(2, result.getTotalElements());
        assertEquals(1, result.getContent().size());
        assertEquals(
                "두 번째 게시물",
                result.getContent().get(0).getContent()
        );
    }

    // 회원별 게시물 조회 테스트
    @Test
    void findPostsByMember() {
        Member member = createMember();
        Beach beach = createBeach();

        postRepository.save(new Post(member, beach, "회원 게시물"));

        var result =
                postRepository.findByMemberIdOrderByCreatedAtDescIdDesc(
                        member.getId(), PageRequest.of(0, 10)
                );

        assertEquals(1, result.getTotalElements());
    }

    // 사진 메타데이터 저장 및 조회 테스트
    @Test
    void savePostMedia() {
        Member member = createMember();
        Beach beach = createBeach();

        Post post = postRepository.save(
                new Post(member, beach, "해변 사진")
        );

        postMediaRepository.save(
                new PostMedia(
                        post,
                        MediaType.IMAGE,
                        "beach.jpg",
                        "uploads/beach.jpg",
                        "image/jpeg",
                        1024L
                )
        );

        var result =
                postMediaRepository.findByPostIdOrderByIdAsc(
                        post.getId()
                );

        assertEquals(1, result.size());
        assertEquals(MediaType.IMAGE, result.get(0).getMediaType());
        assertEquals("beach.jpg", result.get(0).getFileName());
    }

    // 게시물과 미디어 정보 삭제 테스트
    @Test
    void deletePost() {
        Member member = createMember();
        Beach beach = createBeach();

        Post post = postRepository.save(
                new Post(member, beach, "삭제 테스트")
        );

        postMediaRepository.save(
                new PostMedia(
                        post, MediaType.IMAGE,
                        "test.jpg", "uploads/test.jpg",
                        "image/jpeg", 1024L
                )
        );

        Long postId = post.getId();

        postMediaRepository.deleteByPostId(postId);
        postMediaRepository.flush();

        postRepository.delete(post);
        postRepository.flush();

        assertFalse(postRepository.existsById(postId));
        assertTrue(
                postMediaRepository
                        .findByPostIdOrderByIdAsc(postId)
                        .isEmpty()
        );
    }
}