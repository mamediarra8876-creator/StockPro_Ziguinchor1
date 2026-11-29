package com.stockpro.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "paiements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Paiement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bon_commande_id", nullable = false)
    private BonCommande bonCommande;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal montant;

    @Column(name = "methode_paiement", nullable = false, length = 50)
    private String methodePaiement = "WAVE_SANDBOX"; // 'WAVE_SANDBOX', 'ORANGE_MONEY', 'ESPECES'

    @Column(nullable = false, length = 30)
    private String statut = "EN_ATTENTE"; // 'EN_ATTENTE', 'PAYE', 'LITIGE'

    @Column(name = "reference_transaction", unique = true, length = 100)
    private String referenceTransaction;

    @Column(name = "numero_telephone_debite", length = 30)
    private String numeroTelephoneDebite;

    @Column(name = "date_initiation", updatable = false)
    private LocalDateTime dateInitiation = LocalDateTime.now();

    @Column(name = "date_confirmation")
    private LocalDateTime dateConfirmation;
}
