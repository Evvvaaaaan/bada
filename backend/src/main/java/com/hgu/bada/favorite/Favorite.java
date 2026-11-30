package com.hgu.bada.favorite;

import com.hgu.bada.beach.Beach;
import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "favorite",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"user_id", "beach_id"}
        )
)
@Getter
public class Favorite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "beach_id")
    private Beach beach;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Favorite() {
    }

    public Favorite(Long userId, Beach beach) {
        this.userId = userId;
        this.beach = beach;
        this.createdAt = LocalDateTime.now();
    }
}
