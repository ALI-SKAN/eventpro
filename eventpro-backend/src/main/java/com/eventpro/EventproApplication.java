package com.eventpro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Punto de entrada principal de la aplicación EventPro Backend.
 * @SpringBootApplication habilita auto-configuración, escaneo de componentes
 * y configuración de Spring Boot en un solo paso.
 */
@SpringBootApplication
public class EventproApplication {

    public static void main(String[] args) {
        SpringApplication.run(EventproApplication.class, args);
    }
}
