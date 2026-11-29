package com.stockpro.controller;

import com.stockpro.entity.Fournisseur;
import com.stockpro.repository.FournisseurRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/fournisseurs")
@Tag(name = "Gestion des Fournisseurs", description = "Gestion des partenaires grossistes de Ziguinchor et Dakar")
public class FournisseurController {

    private final FournisseurRepository fournisseurRepository;

    public FournisseurController(FournisseurRepository fournisseurRepository) {
        this.fournisseurRepository = fournisseurRepository;
    }

    @GetMapping
    @Operation(summary = "Lister tous les fournisseurs actifs")
    public List<Fournisseur> getAllFournisseurs() {
        return fournisseurRepository.findByActifTrue();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Enregistrer un nouveau fournisseur")
    public ResponseEntity<Fournisseur> createFournisseur(@Valid @RequestBody Fournisseur fournisseur) {
        return new ResponseEntity<>(fournisseurRepository.save(fournisseur), HttpStatus.CREATED);
    }
}
