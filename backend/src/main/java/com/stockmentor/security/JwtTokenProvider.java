package com.stockmentor.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final Key key;
    private final long jwtExpirationInMs;

    public JwtTokenProvider(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.expiration-ms}") long jwtExpirationInMs) {
        String dbUrl = System.getenv("SPRING_DATASOURCE_URL");
        String jwtSecretEnv = System.getenv("APP_JWT_SECRET");
        
        Key finalKey;
        if (dbUrl != null && !dbUrl.trim().isEmpty() && (jwtSecretEnv == null || jwtSecretEnv.trim().isEmpty())) {
            System.err.println("[SECURITY WARNING] Running in production mode (PostgreSQL database detected) but APP_JWT_SECRET environment variable is missing!");
            System.err.println("[SECURITY WARNING] Generating a secure, dynamic, temporary JWT signing key for this server instance session to prevent token spoofing.");
            finalKey = Keys.secretKeyFor(SignatureAlgorithm.HS256);
        } else {
            finalKey = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        }
        
        this.key = finalKey;
        this.jwtExpirationInMs = jwtExpirationInMs;
    }

    public String generateToken(String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String getUsernameFromJWT(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.getSubject();
    }

    public String getRoleFromJWT(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.get("role", String.class);
    }

    public boolean validateToken(String authToken) {
        try {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(authToken);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            // Token is invalid, let it fall through and return false
        }
        return false;
    }
}
