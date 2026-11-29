package com.stockpro.controller;

import com.stockpro.dto.TransfertRequest;
import com.stockpro.service.StockService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/stocks")
@Tag(name = "Gestion des Stocks & Multi-Dépôts", description = "Consultation des stocks par dépôt et transferts inter-dépôts (Boutout, Escale, Tilène)")
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    @PostMapping("/transfert")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTIONNAIRE')")
    @Operation(summary = "Transférer du stock entre deux dépôts", description = "Transaction atomique garantissant l'équilibrage des quantités sans perte ni création")
    public ResponseEntity<?> effectuerTransfert(@Valid @RequestBody TransfertRequest request, Authentication authentication) {
        stockService.effectuerTransfert(request, authentication.getName());
        return ResponseEntity.ok().body("{\"message\": \"Transfert inter-dépôts effectué avec succès\"}");
    }
}
