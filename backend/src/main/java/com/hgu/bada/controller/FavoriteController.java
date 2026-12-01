package com.hgu.bada.controller;

import com.hgu.bada.dto.FavoriteRequest;
import com.hgu.bada.dto.FavoriteResponse;
import com.hgu.bada.entity.Favorite;
import com.hgu.bada.service.FavoriteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Profile("local")
@Tag(name = "Favorite", description = "해변 즐겨찾기 API")
@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    @Operation(summary = "즐겨찾기 등록")
    @PostMapping
    public ResponseEntity<FavoriteResponse> create(
            @Valid @RequestBody FavoriteRequest request) {

        FavoriteResponse response =
                favoriteService.create(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "즐겨찾기 목록 조회")
    @GetMapping
    public List<FavoriteResponse> list() {

        return favoriteService.findAll();
    }

    @Operation(summary = "즐겨찾기 삭제")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        favoriteService.delete(id);

        return ResponseEntity.noContent().build();
    }
}
