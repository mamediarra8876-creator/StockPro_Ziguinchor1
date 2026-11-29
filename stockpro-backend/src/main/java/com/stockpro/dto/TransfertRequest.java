package com.stockpro.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TransfertRequest {

    @NotNull(message = "L'identifiant du produit est obligatoire")
    private Long produitId;

    @NotNull(message = "Le dépôt de départ est obligatoire")
    private Long depotSourceId;

    @NotNull(message = "Le dépôt de destination est obligatoire")
    private Long depotDestinationId;

    @NotNull(message = "La quantité transférée est obligatoire")
    @Min(value = 1, message = "La quantité doit être supérieure à 0")
    private Integer quantite;

    private String motif;
}
