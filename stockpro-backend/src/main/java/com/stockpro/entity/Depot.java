package com.stockpro.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "depots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Depot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // 'DEP-BOUTOUT', 'DEP-ESCALE', 'DEP-TILENE'

    @Column(nullable = false, length = 150)
    private String nom;

    @Column(nullable = false, length = 200)
    private String localisation;

    @Column(length = 50)
    private String type = "MAGASIN"; // 'ENTREPOT', 'MAGASIN', 'BOUTIQUE'

    @Column(nullable = false)
    private boolean actif = true;
}
