package com.eventpro.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Entidad que representa un Evento en la base de datos.
 * Mapeada a la tabla "eventos" mediante JPA.
 *
 * Relaciones:
 *   - MUCHOS eventos pertenecen a UNA categoría (Many-to-One).
 *   - MUCHOS eventos se realizan en UN lugar     (Many-to-One).
 *
 * La capacidad (aforo) no está aquí: es propiedad del Lugar.
 * Las validaciones tampoco están aquí: están en EventoDTO.
 */
@Entity
@Table(name = "eventos")
public class Evento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "titulo", nullable = false, length = 255)
    private String title;

    /** Relación con la categoría (FK: categoria_id). */
    @ManyToOne
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    /** Relación con el lugar/recinto (FK: lugar_id). */
    @ManyToOne
    @JoinColumn(name = "lugar_id")
    private Lugar lugar;

    /** Fecha y hora del evento, como tipo temporal (timestamp). */
    @Column(name = "fecha", nullable = false)
    private LocalDateTime fecha;

    @Column(name = "asistentes")
    private int att;

    @Column(name = "precio")
    private double price;

    @Column(name = "status", nullable = false, length = 50)
    private String status;

    @Column(name = "descripcion", columnDefinition = "TEXT")
    private String desc;

    // ── Constructores ──────────────────────────────────────────────────────────

    public Evento() {}

    public Evento(String title, Categoria categoria, Lugar lugar, LocalDateTime fecha,
                  int att, double price, String status, String desc) {
        this.title     = title;
        this.categoria = categoria;
        this.lugar     = lugar;
        this.fecha     = fecha;
        this.att       = att;
        this.price     = price;
        this.status    = status;
        this.desc      = desc;
    }

    // ── Getters y Setters (campos persistentes) ─────────────────────────────────

    public Long getId()                     { return id; }
    public void setId(Long id)              { this.id = id; }

    public String getTitle()                { return title; }
    public void setTitle(String t)          { this.title = t; }

    public Categoria getCategoria()         { return categoria; }
    public void setCategoria(Categoria c)   { this.categoria = c; }

    public Lugar getLugar()                 { return lugar; }
    public void setLugar(Lugar l)           { this.lugar = l; }

    /** No se serializa como "fecha"; el frontend recibe "date" (ver getDate). */
    @JsonIgnore
    public LocalDateTime getFecha()         { return fecha; }
    public void setFecha(LocalDateTime f)   { this.fecha = f; }

    public int getAtt()                     { return att; }
    public void setAtt(int a)               { this.att = a; }

    public double getPrice()                { return price; }
    public void setPrice(double p)          { this.price = p; }

    public String getStatus()               { return status; }
    public void setStatus(String s)         { this.status = s; }

    public String getDesc()                 { return desc; }
    public void setDesc(String d)           { this.desc = d; }

    // ── Campos calculados para compatibilidad con el frontend ───────────────────
    // @Transient = no son columnas; se calculan a partir de las relaciones.

    /** Expone el nombre de la categoría como "cat". */
    @Transient
    public String getCat() {
        return categoria != null ? categoria.getNombre() : null;
    }

    /** Expone el nombre del lugar como "loc". */
    @Transient
    public String getLoc() {
        return lugar != null ? lugar.getNombre() : null;
    }

    /** Expone la capacidad del lugar como "cap". */
    @Transient
    public int getCap() {
        return (lugar != null && lugar.getCapacidad() != null) ? lugar.getCapacidad() : 0;
    }

    /** Expone la fecha como texto "yyyy-MM-ddTHH:mm" (formato que usa el frontend). */
    @Transient
    public String getDate() {
        return fecha != null ? fecha.toString() : null;
    }
}
