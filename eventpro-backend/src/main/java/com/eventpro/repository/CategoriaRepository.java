package com.eventpro.repository;

import com.eventpro.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repositorio JPA para la entidad Categoria.
 * Hereda las operaciones CRUD básicas de JpaRepository.
 */
@Repository
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    /** Busca una categoría por su nombre exacto. */
    Optional<Categoria> findByNombre(String nombre);
}
