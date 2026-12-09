package com.hgu.bada.repository;

import com.hgu.bada.entity.BeachPhoto;
import com.hgu.bada.dto.BeachPhotoResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BeachPhotoRepository
        extends JpaRepository<BeachPhoto, Long> {

    @Query("""
            SELECT new com.hgu.bada.dto.BeachPhotoResponse(
                p.id,
                p.beach.id,
                p.fileName,
                p.contentType,
                p.fileSize,
                p.createdAt
            )
            FROM BeachPhoto p
            WHERE p.beach.id = :beachId
            ORDER BY p.createdAt DESC, p.id DESC
            """)
    List<BeachPhotoResponse> findPhotoList(
            @Param("beachId") Long beachId);

    Optional<BeachPhoto> findByIdAndBeachId(
            Long id, Long beachId);

    void deleteByBeachId(Long beachId);
}