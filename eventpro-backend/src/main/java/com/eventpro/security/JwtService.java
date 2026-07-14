package com.eventpro.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

/**
 * Servicio encargado de GENERAR y VALIDAR los tokens JWT (JSON Web Token).
 *
 * Un JWT es un texto firmado que el servidor entrega al usuario tras un
 * login correcto. En cada petición posterior el frontend lo envía en la
 * cabecera "Authorization: Bearer <token>" y el servidor comprueba su
 * firma sin necesidad de guardar sesión (autenticación sin estado).
 */
@Service
public class JwtService {

    /** Clave secreta con la que se firma el token (definida en application.properties). */
    @Value("${jwt.secret}")
    private String secret;

    /** Tiempo de vida del token en milisegundos. */
    @Value("${jwt.expiration}")
    private long expiration;

    /** Construye la clave de firma HMAC-SHA a partir del secreto. */
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    /** Genera un token JWT para un usuario, incluyendo su rol como "claim". */
    public String generarToken(String username, String rol) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("rol", rol);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /** Extrae el nombre de usuario (subject) del token. */
    public String extraerUsername(String token) {
        return extraerClaim(token, Claims::getSubject);
    }

    /** Comprueba que el token pertenezca al usuario y no haya expirado. */
    public boolean esValido(String token, String username) {
        final String user = extraerUsername(token);
        return user.equals(username) && !estaExpirado(token);
    }

    private boolean estaExpirado(String token) {
        return extraerClaim(token, Claims::getExpiration).before(new Date());
    }

    private <T> T extraerClaim(String token, Function<Claims, T> resolver) {
        final Claims claims = Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
        return resolver.apply(claims);
    }
}
