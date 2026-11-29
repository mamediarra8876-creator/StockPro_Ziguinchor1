package com.stockpro.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mouvements_stock")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MouvementStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "produit_id", nullable = false)
    private Produit produit;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "depot_id", nullable = false)
    private Depot depot;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @Column(name = "type_mouvement", nullable = false, length = 50)
    private String typeMouvement; // 'ENTREE_RECEPTION', 'SORTIE_VENTE', 'SORTIE_CASSE', 'SORTIE_VOL', 'AJUSTEMENT_INVENTAIRE'

    @Column(nullable = false)
    private Integer quantite;

    @Column(name = "quantite_avant", nullable = false)
    private Integer quantiteAvant;

    @Column(name = "quantite_apres", nullable = false)
    private Integer quantiteApres;

    @Column(name = "reference_document", length = 100)
    private String referenceDocument; // 'REC-2026-XXXX' ou 'BC-2026-XXXX'

    @Column(columnDefinition = "TEXT")
    private String motif;

    @Column(name = "date_mouvement", updatable = false)
    private LocalDateTime dateMouvement = LocalDateTime.now();
}
