package com.eventpro.dto;

import com.eventpro.model.Usuario;

/**
 * DTO para DEVOLVER un usuario al frontend.
 * Nunca incluye la contraseña (ni siquiera cifrada).
 */
public class UsuarioResponse {

    private Long id;
    private String username;
    private String rol;

    public UsuarioResponse(Usuario u) {
        this.id       = u.getId();
        this.username = u.getUsername();
        this.rol      = u.getRol();
    }

    public Long getId()         { return id; }
    public String getUsername() { return username; }
    public String getRol()      { return rol; }
}
