package com.hgu.bada.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Entity
@Table(name = "post_comment")
@Getter
public class PostComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    // 부모 댓글 (일반 댓글은 null)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private PostComment parent;

    @Column(nullable = false, length = 500)
    private String content;

    @Column(nullable = false)
    private boolean deleted = false;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    protected PostComment() {
    }

    public PostComment(
            Member member,
            Post post,
            PostComment parent,
            String content
    ) {
        this.member = member;
        this.post = post;
        this.parent = parent;
        this.content = content;
        this.createdAt = LocalDateTime.now();
    }

    // 댓글 수정
    public void update(String content) {
        this.content = content;
        this.updatedAt = LocalDateTime.now();
    }

    // 논리적 삭제
    public void softDelete() {
        this.deleted = true;
        this.content = "삭제된 댓글입니다.";
        this.updatedAt = LocalDateTime.now();
    }
}