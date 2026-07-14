package com.eventpro.model;

import jakarta.persistence.*;

/**
 * Entidad que representa un Usuario del sistema.
 * Mapeada a la tabla "usuarios".
 *
 * Se usa para la AUTENTICACIÓN y AUTORIZACIÓN con Spring Security.
 * La contraseña se almacena cifrada con BCrypt (nunca en texto plano).
 * El campo "rol" define los permisos (ej. ADMIN, USER) → autorización.
 */
@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String username;

    /** Contraseña cifrada con BCrypt. */
    @Column(nullable = false)
    private String password;

    /** Rol del usuario para la autorización (ej. "ADMIN", "USER"). */
    @Column(nullable = false, length = 50)
    private String rol;

    // ── Constructores ──────────────────────────────────────────────────────────

    public Usuario() {}

    public Usuario(String username, String password, String rol) {
        this.username = username;
        this.password = password;
        this.rol      = rol;
    }

    // ── Getters y Setters ──────────────────────────────────────────────────────

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }

    public String getUsername()               { return username; }
    public void setUsername(String username)  { this.username = username; }

    public String getPassword()               { return password; }
    public void setPassword(String password)  { this.password = password; }

    public String getRol()                    { return rol; }
    public void setRol(String rol)            { this.rol = rol; }
}
