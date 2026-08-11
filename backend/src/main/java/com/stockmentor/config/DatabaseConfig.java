package com.stockmentor.config;

import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class DatabaseConfig {

    @Bean
    @Primary
    public DataSourceProperties dataSourceProperties(DataSourceProperties properties) {
        String dbUrl = System.getenv("SPRING_DATASOURCE_URL");
        if (dbUrl == null || dbUrl.trim().isEmpty()) {
            dbUrl = System.getenv("DATABASE_URL");
        }

        if (dbUrl != null && !dbUrl.trim().isEmpty()) {
            if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
                // Convert postgres:// or postgresql:// to jdbc:postgresql://
                String jdbcUrl = dbUrl
                        .replace("postgres://", "jdbc:postgresql://")
                        .replace("postgresql://", "jdbc:postgresql://");
                properties.setUrl(jdbcUrl);
            }
        }
        return properties;
    }
}
