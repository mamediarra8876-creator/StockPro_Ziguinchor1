package com.stockpro.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class VenteResponse {
    private String numeroRecu;
    private String produitNom;
    private Integer quantiteVendue;
    private BigDecimal prixUnitaire;
    private BigDecimal montantTotal;
    private Integer nouveauStock;
    private String depotNom;
    private LocalDateTime dateVente;
}
