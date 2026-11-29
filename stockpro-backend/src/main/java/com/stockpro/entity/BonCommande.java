package com.stockpro.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bons_commande")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BonCommande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_bc", nullable = false, unique = true, length = 50)
    private String numeroBc; // Ex: 'BC-2026-0001'

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "fournisseur_id", nullable = false)
    private Fournisseur fournisseur;

    @Column(nullable = false, length = 30)
    private String statut = "BROUILLON"; // 'BROUILLON', 'VALIDE', 'RECU', 'SOLDE', 'ANNULE'

    @Column(name = "montant_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal montantTotal = BigDecimal.ZERO;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "depot_livraison_id")
    private Depot depotLivraison;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cree_par", nullable = false)
    private Utilisateur creePar;

    @Column(name = "date_emission", updatable = false)
    private LocalDateTime dateEmission = LocalDateTime.now();

    @Column(name = "date_validation")
    private LocalDateTime dateValidation;

    @Column(name = "date_reception")
    private LocalDateTime dateReception;

    @Column(name = "date_solde")
    private LocalDateTime dateSolde;
}
