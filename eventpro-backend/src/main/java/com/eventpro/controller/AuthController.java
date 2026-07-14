package com.eventpro.controller;

import com.eventpro.dto.AuthResponse;
import com.eventpro.dto.LoginRequest;
import com.eventpro.model.Usuario;
import com.eventpro.repository.UsuarioRepository;
import com.eventpro.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controlador de AUTENTICACIÓN.
 *
 * Expone el endpoint público de login. Si las credenciales son correctas,
 * genera y devuelve un token JWT que el frontend usará en las siguientes
 * peticiones a los endpoints protegidos.
 *
 *   POST /api/auth/login  { username, password }  →  { token, username, rol }
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          UsuarioRepository usuarioRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            // Spring Security verifica usuario + contraseña (contra la BD, con BCrypt).
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(), request.getPassword()));

            Usuario usuario = usuarioRepository.findByUsername(request.getUsername())
                    .orElseThrow();

            String token = jwtService.generarToken(usuario.getUsername(), usuario.getRol());

            return ResponseEntity.ok(
                    new AuthResponse(token, usuario.getUsername(), usuario.getRol()));

        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "Usuario o contraseña incorrectos"));
        }
    }
}
