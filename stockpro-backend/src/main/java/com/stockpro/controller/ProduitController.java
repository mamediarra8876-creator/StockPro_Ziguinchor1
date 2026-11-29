package com.stockpro.controller;

import com.stockpro.entity.Produit;
import com.stockpro.repository.ProduitRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/produits")
@Tag(name = "Gestion des Produits", description = "CRUD Produits, recherche par code-barres, référence et filtrage par catégorie")
public class ProduitController {

    private final ProduitRepository produitRepository;

    public ProduitController(ProduitRepository produitRepository) {
        this.produitRepository = produitRepository;
    }

    @GetMapping
    @Operation(summary = "Lister tous les produits", description = "Retourne la liste complète des articles du catalogue de quincaillerie")
    public List<Produit> getAllProduits() {
        return produitRepository.findByActifTrue();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir un produit par son ID")
    public ResponseEntity<Produit> getProduitById(@PathVariable Long id) {
        return produitRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/code-barres/{codeBarres}")
    @Operation(summary = "Rechercher par code-barres EAN-13", description = "Recherche instantanée pour scanner de caisse vendeur")
    public ResponseEntity<Produit> getProduitByCodeBarres(@PathVariable String codeBarres) {
        return produitRepository.findByCodeBarres(codeBarres)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Ajouter un nouveau produit", description = "Réservé à l'Administrateur et au Gestionnaire")
    public ResponseEntity<Produit> createProduit(@Valid @RequestBody Produit produit) {
        Produit created = produitRepository.save(produit);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Modifier une fiche produit")
    public ResponseEntity<Produit> updateProduit(@PathVariable Long id, @Valid @RequestBody Produit produitDetails) {
        return produitRepository.findById(id).map(produit -> {
            produit.setNom(produitDetails.getNom());
            produit.setDescription(produitDetails.getDescription());
            produit.setCategorie(produitDetails.getCategorie());
            produit.setPrixAchat(produitDetails.getPrixAchat());
            produit.setPrixVente(produitDetails.getPrixVente());
            produit.setSeuilMinimum(produitDetails.getSeuilMinimum());
            produit.setDatePeremption(produitDetails.getDatePeremption());
            return ResponseEntity.ok(produitRepository.save(produit));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Désactivation logique d'un produit", description = "Suppression logique réservée à l'administrateur pour conserver l'historique des ventes")
    public ResponseEntity<Void> deleteProduit(@PathVariable Long id) {
        return produitRepository.findById(id).map(produit -> {
            produit.setActif(false);
            produitRepository.save(produit);
            return new ResponseEntity<Void>(HttpStatus.NO_CONTENT);
        }).orElse(ResponseEntity.notFound().build());
    }
}
