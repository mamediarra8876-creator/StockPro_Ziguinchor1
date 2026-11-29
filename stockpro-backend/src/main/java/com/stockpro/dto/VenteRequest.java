package com.stockpro.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VenteRequest {

    @NotNull(message = "L'identifiant du produit est obligatoire")
    private Long produitId;

    @NotNull(message = "L'identifiant du dépôt source est obligatoire")
    private Long depotId;

    @NotNull(message = "La quantité est requise")
    @Min(value = 1, message = "La quantité doit être d'au moins 1")
    private Integer quantite;

    private String modePaiement = "ESPECES"; // 'ESPECES', 'WAVE', 'ORANGE_MONEY'
}
