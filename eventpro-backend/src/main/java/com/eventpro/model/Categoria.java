package com.eventpro.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Entidad que representa una Categoría de eventos.
 * Mapeada a la tabla "categorias".
 *
 * Relación: una Categoría tiene MUCHOS Eventos (One-to-Many).
 * Es el lado "uno" de la relación; el lado "muchos" está en Evento.
 */
@Entity
@Table(name = "categorias")
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String nombre;

    /**
     * Lista de eventos que pertenecen a esta categoría.
     * mappedBy = "categoria" indica que la relación la gestiona
     * el campo "categoria" de la entidad Evento.
     * @JsonIgnore evita un bucle infinito al convertir a JSON
     * (Categoria -> eventos -> categoria -> eventos ...).
     */
    @OneToMany(mappedBy = "categoria")
    @JsonIgnore
    private List<Evento> eventos = new ArrayList<>();

    // ── Constructores ──────────────────────────────────────────────────────────

    public Categoria() {}

    public Categoria(String nombre) {
        this.nombre = nombre;
    }

    // ── Getters y Setters ──────────────────────────────────────────────────────

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }

    public String getNombre()                 { return nombre; }
    public void setNombre(String nombre)      { this.nombre = nombre; }

    public List<Evento> getEventos()          { return eventos; }
    public void setEventos(List<Evento> e)    { this.eventos = e; }
}
