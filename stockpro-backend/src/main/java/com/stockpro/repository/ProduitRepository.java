package com.stockpro.repository;

import com.stockpro.entity.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, Long> {
    Optional<Produit> findByCodeBarres(String codeBarres);
    Optional<Produit> findByReference(String reference);
    List<Produit> findByActifTrue();
}
