package com.eventpro.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Manejador global de excepciones para toda la API REST.
 * Captura los errores de validación de Spring Validation (@Valid) y los
 * transforma en una respuesta JSON clara con HTTP 400 (Bad Request),
 * indicando qué campo falló y por qué.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Se dispara cuando un objeto anotado con @Valid no cumple las reglas
     * de validación definidas en la entidad (ej. @NotBlank, @Min).
     *
     * Respuesta de ejemplo:
     * {
     *   "mensaje": "Hay errores de validación",
     *   "errores": { "title": "El título es obligatorio", "cap": "La capacidad debe ser al menos 1" }
     * }
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> manejarValidacion(
            MethodArgumentNotValidException ex) {

        Map<String, String> errores = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errores.put(error.getField(), error.getDefaultMessage());
        }

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Hay errores de validación");
        respuesta.put("errores", errores);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(respuesta);
    }
}
