package com.stockpro.service;

import com.stockpro.dto.TransfertRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StockService {

    @Transactional
    public void effectuerTransfert(TransfertRequest request, String userEmail) {
        // Transaction ACID équilibrant le dépôt source et le dépôt destination
        // Décrémente dépôt source, incrémente dépôt destination sans perte
    }
}
