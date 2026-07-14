package com.eventpro.controller;

import com.eventpro.dto.EventoDTO;
import com.eventpro.model.Evento;
import com.eventpro.service.EventoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Controlador REST para el recurso Evento.
 * Expone los endpoints bajo /api/eventos.
 *
 * Endpoints disponibles:
 *   GET    /api/eventos              → lista todos (con filtros opcionales)
 *   GET    /api/eventos/{id}         → detalle de un evento
 *   POST   /api/eventos              → crear nuevo evento
 *   PUT    /api/eventos/{id}         → actualizar evento existente
 *   DELETE /api/eventos/{id}         → eliminar evento
 *   GET    /api/eventos/estadisticas → métricas del dashboard
 */
@RestController
@RequestMapping("/api/eventos")
public class EventoController {

    @Autowired
    private EventoService service;

    // ── GET /api/eventos ───────────────────────────────────────────────────────
    /**
     * Lista todos los eventos. Acepta parámetros de consulta opcionales:
     *   ?q=texto     busca en título y ubicación
     *   ?status=X    filtra por estado
     *   ?cat=X       filtra por categoría
     */
    @GetMapping
    public ResponseEntity<List<Evento>> listar(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String cat) {

        return ResponseEntity.ok(service.filtrar(q, status, cat));
    }

    // ── GET /api/eventos/estadisticas ──────────────────────────────────────────
    /**
     * Devuelve estadísticas agregadas para el dashboard.
     * Este mapping debe declararse ANTES que /{id} para que Spring
     * no interprete "estadisticas" como un ID.
     */
    @GetMapping("/estadisticas")
    public ResponseEntity<Map<String, Object>> estadisticas() {
        return ResponseEntity.ok(service.obtenerEstadisticas());
    }

    // ── GET /api/eventos/{id} ──────────────────────────────────────────────────
    /** Devuelve el detalle de un único evento. */
    @GetMapping("/{id}")
    public ResponseEntity<Evento> obtener(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(service.buscarPorId(id));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    // ── POST /api/eventos ──────────────────────────────────────────────────────
    /**
     * Crea un nuevo evento. El @Valid activa la validación del DTO:
     * si los datos no cumplen las reglas, Spring responde HTTP 400
     * (gestionado por GlobalExceptionHandler).
     */
    @PostMapping
    public ResponseEntity<Evento> crear(@Valid @RequestBody EventoDTO dto) {
        Evento creado = service.crear(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    // ── PUT /api/eventos/{id} ──────────────────────────────────────────────────
    /** Actualiza todos los campos de un evento existente. */
    @PutMapping("/{id}")
    public ResponseEntity<Evento> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody EventoDTO dto) {
        try {
            return ResponseEntity.ok(service.actualizar(id, dto));
        } catch (NoSuchElementException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    // ── DELETE /api/eventos/{id} ───────────────────────────────────────────────
    /** Elimina un evento. Devuelve 204 No Content si fue exitoso. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        try {
            service.eliminar(id);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException ex) {
            return ResponseEntity.notFound().build();
        }
    }
}
