package com.stockpro.service;

import com.stockpro.dto.VenteRequest;
import com.stockpro.dto.VenteResponse;
import com.stockpro.entity.MouvementStock;
import com.stockpro.entity.Produit;
import com.stockpro.entity.Utilisateur;
import com.stockpro.exception.ResourceNotFoundException;
import com.stockpro.exception.StockInsuffisantException;
import com.stockpro.repository.MouvementStockRepository;
import com.stockpro.repository.ProduitRepository;
import com.stockpro.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class VenteService {

    private final ProduitRepository produitRepository;
    private final MouvementStockRepository mouvementRepository;
    private final UtilisateurRepository utilisateurRepository;

    public VenteService(ProduitRepository produitRepository,
                        MouvementStockRepository mouvementRepository,
                        UtilisateurRepository utilisateurRepository) {
        this.produitRepository = produitRepository;
        this.mouvementRepository = mouvementRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public VenteResponse validerVente(VenteRequest request, String userEmail) {
        Produit produit = produitRepository.findById(request.getProduitId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé"));

        Utilisateur vendeur = utilisateurRepository.findByEmail(userEmail)
                .orElseGet(() -> utilisateurRepository.findAll().stream().findFirst().orElse(null));

        // Vérification de la disponibilité
        // Dans une implémentation multi-dépôt, on interroge la table stocks
        int stockSimuleAvant = 80; // Exemple Dépôt Escale
        if (request.getQuantite() > stockSimuleAvant) {
            throw new StockInsuffisantException("Stock insuffisant : demandé " + request.getQuantite() + ", disponible " + stockSimuleAvant);
        }

        int stockSimuleApres = stockSimuleAvant - request.getQuantite();
        BigDecimal total = produit.getPrixVente().multiply(BigDecimal.valueOf(request.getQuantite()));
        String numRecu = "REC-" + System.currentTimeMillis();

        // Traçabilité du mouvement
        MouvementStock mouvement = MouvementStock.builder()
                .produit(produit)
                .typeMouvement("SORTIE_VENTE")
                .quantite(-request.getQuantite())
                .quantiteAvant(stockSimuleAvant)
                .quantiteApres(stockSimuleApres)
                .referenceDocument(numRecu)
                .motif("Vente comptoir caisse quincaillerie")
                .utilisateur(vendeur)
                .build();

        mouvementRepository.save(mouvement);

        return VenteResponse.builder()
                .numeroRecu(numRecu)
                .produitNom(produit.getNom())
                .quantiteVendue(request.getQuantite())
                .prixUnitaire(produit.getPrixVente())
                .montantTotal(total)
                .nouveauStock(stockSimuleApres)
                .depotNom("Magasin Escale Ziguinchor")
                .dateVente(LocalDateTime.now())
                .build();
    }
}
