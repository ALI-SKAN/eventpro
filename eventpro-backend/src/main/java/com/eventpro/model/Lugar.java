package com.eventpro.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Entidad que representa un Lugar (recinto) donde se realiza un evento.
 * Mapeada a la tabla "lugares".
 *
 * La capacidad (aforo) es una propiedad del lugar, no del evento.
 * Relación: un Lugar puede albergar MUCHOS Eventos (One-to-Many).
 */
@Entity
@Table(name = "lugares")
public class Lugar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255, unique = true)
    private String nombre;

    @Column(nullable = false)
    private Integer capacidad;

    @OneToMany(mappedBy = "lugar")
    @JsonIgnore
    private List<Evento> eventos = new ArrayList<>();

    // ── Constructores ──────────────────────────────────────────────────────────

    public Lugar() {}

    public Lugar(String nombre, Integer capacidad) {
        this.nombre     = nombre;
        this.capacidad  = capacidad;
    }

    // ── Getters y Setters ──────────────────────────────────────────────────────

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }

    public String getNombre()                 { return nombre; }
    public void setNombre(String nombre)      { this.nombre = nombre; }

    public Integer getCapacidad()             { return capacidad; }
    public void setCapacidad(Integer c)       { this.capacidad = c; }

    public List<Evento> getEventos()          { return eventos; }
    public void setEventos(List<Evento> e)    { this.eventos = e; }
}
