package com.stockpro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class StockProApplication {

    public static void main(String[] args) {
        SpringApplication.run(StockProApplication.class, args);
        System.out.println("==================================================================");
        System.out.println("  StockPro Ziguinchor - API Backend démarrée avec succès !");
        System.out.println("  Documentation Swagger OpenAPI : http://localhost:8080/api/swagger-ui.html");
        System.out.println("==================================================================");
    }
}
