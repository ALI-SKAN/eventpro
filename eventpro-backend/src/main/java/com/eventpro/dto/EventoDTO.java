package com.eventpro.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * DTO (Data Transfer Object) que recibe los datos del evento desde el frontend.
 *
 * Aquí viven las ANOTACIONES DE VALIDACIÓN de Spring Validation.
 * El controlador valida este DTO con @Valid antes de convertirlo en
 * una entidad Evento. Así separamos la validación de entrada (DTO)
 * del mapeo a la base de datos (entidad).
 *
 * El campo "cat" llega como texto (nombre de la categoría) y el servicio
 * lo resuelve hacia la entidad Categoria correspondiente.
 */
public class EventoDTO {

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 150, message = "El título no puede superar los 150 caracteres")
    private String title;

    @NotBlank(message = "La categoría es obligatoria")
    private String cat;

    @NotBlank(message = "La fecha es obligatoria")
    private String date;

    @NotBlank(message = "La ubicación es obligatoria")
    private String loc;

    @Min(value = 1, message = "La capacidad debe ser al menos 1")
    private int cap;

    @Min(value = 0, message = "Los asistentes no pueden ser negativos")
    private int att;

    @PositiveOrZero(message = "El precio no puede ser negativo")
    private double price;

    @NotBlank(message = "El estado es obligatorio")
    private String status;

    @Size(max = 2000, message = "La descripción no puede superar los 2000 caracteres")
    private String desc;

    // ── Getters y Setters ──────────────────────────────────────────────────────

    public String getTitle()            { return title; }
    public void setTitle(String t)      { this.title = t; }

    public String getCat()              { return cat; }
    public void setCat(String c)        { this.cat = c; }

    public String getDate()             { return date; }
    public void setDate(String d)       { this.date = d; }

    public String getLoc()              { return loc; }
    public void setLoc(String l)        { this.loc = l; }

    public int getCap()                 { return cap; }
    public void setCap(int c)           { this.cap = c; }

    public int getAtt()                 { return att; }
    public void setAtt(int a)           { this.att = a; }

    public double getPrice()            { return price; }
    public void setPrice(double p)      { this.price = p; }

    public String getStatus()           { return status; }
    public void setStatus(String s)     { this.status = s; }

    public String getDesc()             { return desc; }
    public void setDesc(String d)       { this.desc = d; }
}
