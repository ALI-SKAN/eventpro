package com.eventpro.controller;

import com.eventpro.dto.UsuarioRequest;
import com.eventpro.dto.UsuarioResponse;
import com.eventpro.model.Usuario;
import com.eventpro.repository.UsuarioRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

/**
 * Controlador de GESTIÓN DE USUARIOS.
 *
 * Todas estas rutas están restringidas al rol ADMIN (ver SecurityConfig):
 *   GET    /api/usuarios        → lista todos los usuarios
 *   POST   /api/usuarios        → crea un usuario nuevo (contraseña cifrada con BCrypt)
 *   DELETE /api/usuarios/{id}   → elimina un usuario
 *
 * La contraseña siempre se guarda cifrada y nunca se devuelve al frontend.
 */
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(UsuarioRepository usuarioRepository,
                             PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder   = passwordEncoder;
    }

    /** Lista todos los usuarios (sin contraseñas). */
    @GetMapping
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream()
                .map(UsuarioResponse::new)
                .toList();
    }

    /** Crea un usuario nuevo. Cifra la contraseña con BCrypt antes de guardarla. */
    @PostMapping
    public ResponseEntity<?> crear(@Valid @RequestBody UsuarioRequest request) {
        // No permitir nombres de usuario repetidos.
        if (usuarioRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", "Ya existe un usuario con ese nombre."));
        }

        Usuario usuario = new Usuario(
                request.getUsername(),
                passwordEncoder.encode(request.getPassword()),  // ← hash BCrypt
                request.getRol());

        usuarioRepository.save(usuario);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UsuarioResponse(usuario));
    }

    /** Elimina un usuario. No permite que el admin se borre a sí mismo. */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id, Principal principal) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensaje", "El usuario no existe."));
        }

        // Evita que el usuario conectado borre su propia cuenta (quedaría bloqueado).
        if (usuario.getUsername().equals(principal.getName())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", "No puedes eliminar tu propia cuenta."));
        }

        usuarioRepository.delete(usuario);
        return ResponseEntity.ok(Map.of("mensaje", "Usuario eliminado."));
    }
}
