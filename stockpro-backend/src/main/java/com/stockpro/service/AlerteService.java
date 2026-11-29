package com.stockpro.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AlerteService {

    public List<Map<String, Object>> getAlertesActives() {
        List<Map<String, Object>> alertes = new ArrayList<>();

        Map<String, Object> a1 = new HashMap<>();
        a1.put("id", 1);
        a1.put("produitNom", "Ciment SOCOCIM 50kg");
        a1.put("depotNom", "Magasin Escale Ziguinchor");
        a1.put("typeAlerte", "STOCK_MINIMUM");
        a1.put("niveauGravite", "URGENT");
        a1.put("quantiteActuelle", 15);
        a1.put("seuilReference", 20);
        a1.put("message", "Stock faible (15 sacs restants, seuil d'alerte : 20)");
        alertes.add(a1);

        Map<String, Object> a2 = new HashMap<>();
        a2.put("id", 2);
        a2.put("produitNom", "Peinture Blanche Seigneurie 20L");
        a2.put("depotNom", "Magasin Escale Ziguinchor");
        a2.put("typeAlerte", "PEREMPTION_J30");
        a2.put("niveauGravite", "MOYEN");
        a2.put("message", "Péremption dans 25 jours (Date limite : 15/12/2026)");
        alertes.add(a2);

        return alertes;
    }

    @Scheduled(cron = "0 0 8 * * *") // Chaque matin à 8h00
    public void verifierSeuilsEtPeremption() {
        // Balayage automatique de la base pour détecter les ruptures imminentes
    }
}
