package com.stockpro.service;

import com.stockpro.entity.BonCommande;
import com.stockpro.entity.Paiement;
import com.stockpro.exception.ResourceNotFoundException;
import com.stockpro.repository.BonCommandeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class BonCommandeService {

    private final BonCommandeRepository commandeRepository;

    public BonCommandeService(BonCommandeRepository commandeRepository) {
        this.commandeRepository = commandeRepository;
    }

    @Transactional
    public BonCommande changerStatut(Long id, String nouveauStatut) {
        BonCommande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bon de commande non trouvé"));
        commande.setStatut(nouveauStatut);
        if ("VALIDE".equals(nouveauStatut)) {
            commande.setDateValidation(LocalDateTime.now());
        }
        return commandeRepository.save(commande);
    }

    @Transactional
    public BonCommande receptionnerMarchandises(Long id) {
        BonCommande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bon de commande non trouvé"));
        commande.setStatut("RECU");
        commande.setDateReception(LocalDateTime.now());
        // Augmentation automatique du stock dans le dépôt ciblé
        return commandeRepository.save(commande);
    }

    @Transactional
    public Paiement simulerPaiementWave(Long id, String telephone) {
        BonCommande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bon de commande non trouvé"));
        commande.setStatut("SOLDE");
        commande.setDateSolde(LocalDateTime.now());
        commandeRepository.save(commande);

        return Paiement.builder()
                .bonCommande(commande)
                .montant(commande.getMontantTotal())
                .methodePaiement("WAVE_SANDBOX")
                .statut("PAYE")
                .referenceTransaction("WAVE-SN-" + System.currentTimeMillis())
                .numeroTelephoneDebite(telephone)
                .dateConfirmation(LocalDateTime.now())
                .build();
    }
}
