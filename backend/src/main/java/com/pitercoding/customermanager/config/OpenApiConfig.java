package com.pitercoding.customermanager.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customerManagerOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Customer Manager API")
                .description("REST API to create, list, update and delete customers.")
                .version("1.0.0")
                .license(new License().name("MIT").url("https://opensource.org/licenses/MIT")));
    }
}
