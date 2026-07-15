package com.eventpro.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Configuración central de SPRING SECURITY.
 *
 * Define:
 *   - Qué rutas son públicas y cuáles requieren autenticación (autorización).
 *   - El cifrado de contraseñas (BCrypt).
 *   - La política sin estado (stateless): no se usan sesiones, solo JWT.
 *   - El filtro JWT que valida el token en cada petición.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // CORS habilitado para que el frontend pueda consumir la API.
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            // Se desactiva CSRF porque la API es sin estado y usa JWT.
            .csrf(csrf -> csrf.disable())
            // Reglas de AUTORIZACIÓN por ruta.
            .authorizeHttpRequests(auth -> auth
                // Rutas públicas: login, vista Thymeleaf y recursos estáticos.
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/panel/**", "/", "/index.html").permitAll()
                .requestMatchers("/css/**", "/js/**", "/webjars/**", "/error").permitAll()
                // Gestión de usuarios: SOLO el rol ADMIN (autorización por rol).
                .requestMatchers("/api/usuarios/**").hasRole("ADMIN")
                // Cualquier otra petición a la API requiere estar autenticado (JWT válido).
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll()
            )
            // Sin sesiones: cada petición se autentica con su token JWT.
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            // Se añade el filtro JWT antes del filtro estándar de usuario/contraseña.
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** Codificador de contraseñas: BCrypt (hash con sal). */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** Expone el AuthenticationManager para usarlo en el login. */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /** Configuración CORS aplicada a la cadena de seguridad. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
