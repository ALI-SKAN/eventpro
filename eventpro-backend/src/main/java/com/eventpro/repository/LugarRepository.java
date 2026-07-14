package com.eventpro.repository;

import com.eventpro.model.Lugar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repositorio JPA para la entidad Lugar.
 * Hereda las operaciones CRUD básicas de JpaRepository.
 */
@Repository
public interface LugarRepository extends JpaRepository<Lugar, Long> {

    /** Busca un lugar por su nombre exacto. */
    Optional<Lugar> findByNombre(String nombre);
}
