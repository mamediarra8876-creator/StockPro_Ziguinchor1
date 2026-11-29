package com.stockpro.controller;

import com.stockpro.service.AlerteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alertes")
@Tag(name = "Centre des Alertes Automatiques", description = "Détection temps réel des seuils minimums et alertes de péremption J-30 et J-7")
public class AlerteController {

    private final AlerteService alerteService;

    public AlerteController(AlerteService alerteService) {
        this.alerteService = alerteService;
    }

    @GetMapping
    @Operation(summary = "Lister les alertes actives de stock et de péremption")
    public ResponseEntity<?> getAlertesActives() {
        return ResponseEntity.ok(alerteService.getAlertesActives());
    }

    @PostMapping("/verifier")
    @Operation(summary = "Déclencher manuellement le contrôle des seuils de réapprovisionnement")
    public ResponseEntity<?> verifierManuellement() {
        alerteService.verifierSeuilsEtPeremption();
        return ResponseEntity.ok("{\"message\": \"Contrôle des stocks effectué avec succès\"}");
    }
}
