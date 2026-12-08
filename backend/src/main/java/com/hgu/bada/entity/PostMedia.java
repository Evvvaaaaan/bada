package com.hgu.bada.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Entity
@Table(name = "post_media")
@Getter
public class PostMedia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private MediaType mediaType;

    @Column(nullable = false, length = 255)
    private String fileName;

    @Column(nullable = false, length = 500)
    private String filePath;

    @Column(nullable = false, length = 100)
    private String contentType;

    @Column(nullable = false)
    private Long fileSize;

    @Lob
    @Column(columnDefinition = "MEDIUMBLOB")
    private byte[] data;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected PostMedia() {
    }

    public PostMedia(
            Post post,
            MediaType mediaType,
            String fileName,
            String filePath,
            String contentType,
            Long fileSize
    ) {
        this.post = post;
        this.mediaType = mediaType;
        this.fileName = fileName;
        this.filePath = filePath;
        this.contentType = contentType;
        this.fileSize = fileSize;
    }

    public PostMedia(
            Post post,
            MediaType mediaType,
            String fileName,
            String filePath,
            String contentType,
            byte[] data
    ) {
        this(post, mediaType, fileName, filePath,
                contentType, (long) data.length);

        this.data = data;
    }

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
