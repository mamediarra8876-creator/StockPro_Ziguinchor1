package com.stockpro.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "fournisseurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fournisseur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // 'FOURN-SOCOCIM'

    @Column(nullable = false, length = 200)
    private String nom;

    @Column(nullable = false, length = 30)
    private String telephone;

    @Column(length = 150)
    private String email;

    @Column(nullable = false)
    private String adresse;

    @Column(name = "secteur_activite", length = 150)
    private String secteurActivite;

    @Column(nullable = false)
    private boolean actif = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
