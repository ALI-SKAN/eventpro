package com.eventpro.repository;

import com.eventpro.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la entidad Usuario.
 * Spring Data genera automáticamente las consultas.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    /** Busca un usuario por su nombre de usuario (para el login). */
    Optional<Usuario> findByUsername(String username);
}
