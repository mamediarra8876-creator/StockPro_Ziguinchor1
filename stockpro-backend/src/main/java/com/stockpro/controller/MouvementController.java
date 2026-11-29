package com.stockpro.controller;

import com.stockpro.dto.VenteRequest;
import com.stockpro.dto.VenteResponse;
import com.stockpro.entity.MouvementStock;
import com.stockpro.repository.MouvementStockRepository;
import com.stockpro.service.VenteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mouvements")
@Tag(name = "Mouvements de Stock & Caisse", description = "Ventes caisse avec déduction atomique, entrées, sorties, pertes et audit des mouvements")
public class MouvementController {

    private final VenteService venteService;
    private final MouvementStockRepository mouvementRepository;

    public MouvementController(VenteService venteService, MouvementStockRepository mouvementRepository) {
        this.venteService = venteService;
        this.mouvementRepository = mouvementRepository;
    }

    @PostMapping("/vente")
    @PreAuthorize("hasAnyRole('ADMIN', 'VENDEUR')")
    @Operation(summary = "Enregistrer une vente en caisse", description = "Déduction automatique et immédiate du stock sous transaction ACID et génération du reçu de caisse")
    public ResponseEntity<VenteResponse> enregistrerVente(@Valid @RequestBody VenteRequest request, Authentication authentication) {
        VenteResponse response = venteService.validerVente(request, authentication.getName());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "Consulter l'historique chronologique des mouvements de stock")
    public List<MouvementStock> getHistoriqueMouvements() {
        return mouvementRepository.findAllByOrderByDateMouvementDesc();
    }
}
