package com.stockpro.controller;

import com.stockpro.entity.BonCommande;
import com.stockpro.entity.Paiement;
import com.stockpro.repository.BonCommandeRepository;
import com.stockpro.service.BonCommandeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/commandes")
@Tag(name = "Bons de Commande & Approvisionnements", description = "Gestion du cycle de vie des commandes fournisseur (Brouillon -> Validé -> Reçu -> Soldé) et simulation Wave")
public class CommandeController {

    private final BonCommandeRepository commandeRepository;
    private final BonCommandeService commandeService;

    public CommandeController(BonCommandeRepository commandeRepository, BonCommandeService commandeService) {
        this.commandeRepository = commandeRepository;
        this.commandeService = commandeService;
    }

    @GetMapping
    @Operation(summary = "Lister les bons de commande")
    public List<BonCommande> getAllCommandes() {
        return commandeRepository.findAll();
    }

    @PatchMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Valider un bon de commande (Passage à l'état VALIDE)")
    public ResponseEntity<BonCommande> validerCommande(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.changerStatut(id, "VALIDE"));
    }

    @PatchMapping("/{id}/receptionner")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Réceptionner la marchandise (Passage à RECU et incrémentation automatique du stock)")
    public ResponseEntity<BonCommande> receptionnerCommande(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.receptionnerMarchandises(id));
    }

    @PostMapping("/{id}/paiement-wave")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Simuler un règlement fournisseur Wave Sandbox (Passage à SOLDE)")
    public ResponseEntity<Paiement> simulerPaiementWave(@PathVariable Long id, @RequestParam String telephone) {
        return ResponseEntity.ok(commandeService.simulerPaiementWave(id, telephone));
    }
}
