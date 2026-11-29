package com.stockpro.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI stockProOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("StockPro Ziguinchor API REST")
                        .description("Plateforme intelligente de gestion des stocks de quincaillerie multi-dépôts (Boutout, Escale, Tilène) avec simulation de paiement Wave - UASZ Licence 3")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Département Informatique UASZ")
                                .email("contact@stockpro.uasz.sn")
                                .url("https://www.uasz.sn"))
                        .license(new License().name("Apache 2.0").url("https://springdoc.org")))
                .servers(List.of(
                        new Server().url("http://localhost:8080/api").description("Serveur Local de Développement"),
                        new Server().url("http://api.stockpro.sn/api").description("Serveur de Production Ziguinchor")
                ))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Entrez votre jeton JWT généré lors de la connexion pour autoriser les requêtes")));
    }
}
