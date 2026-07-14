package com.eventpro.repository;

import com.eventpro.model.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio JPA para la entidad Evento.
 * Extiende JpaRepository para heredar operaciones CRUD básicas.
 * Define una consulta personalizada para búsqueda y filtrado.
 */
@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {

    /**
     * Búsqueda combinada: texto libre + estado + categoría.
     * Parámetros nulos o vacíos se ignoran (no filtran).
     * El filtro de categoría usa el nombre de la categoría relacionada
     * (e.categoria.nombre), navegando la relación @ManyToOne.
     */
    @Query("SELECT e FROM Evento e WHERE " +
           "(:q = '' OR LOWER(e.title)         LIKE LOWER(CONCAT('%', :q, '%')) " +
           "          OR LOWER(e.lugar.nombre)  LIKE LOWER(CONCAT('%', :q, '%'))) AND " +
           "(:status = '' OR e.status = :status) AND " +
           "(:cat    = '' OR e.categoria.nombre = :cat)")
    List<Evento> filtrar(@Param("q")      String q,
                         @Param("status") String status,
                         @Param("cat")    String cat);
}
