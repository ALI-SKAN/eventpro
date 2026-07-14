package com.eventpro.service;

import com.eventpro.dto.EventoDTO;
import com.eventpro.model.Categoria;
import com.eventpro.model.Evento;
import com.eventpro.model.Lugar;
import com.eventpro.repository.CategoriaRepository;
import com.eventpro.repository.EventoRepository;
import com.eventpro.repository.LugarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Capa de servicio que encapsula la lógica de negocio para los Eventos.
 * El controlador delega aquí todas las operaciones; los repositorios
 * solo se acceden desde esta clase.
 */
@Service
public class EventoService {

    @Autowired
    private EventoRepository repository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Autowired
    private LugarRepository lugarRepository;

    // ── Consultas ──────────────────────────────────────────────────────────────

    /** Devuelve todos los eventos almacenados. */
    public List<Evento> listarTodos() {
        return repository.findAll();
    }

    /** Busca un evento por su ID; lanza excepción si no existe. */
    public Evento buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Evento no encontrado con id: " + id));
    }

    /**
     * Búsqueda y filtrado combinado.
     * Los parámetros vacíos o nulos no se aplican como filtro.
     */
    public List<Evento> filtrar(String q, String status, String cat) {
        boolean sinFiltros = esVacio(q) && esVacio(status) && esVacio(cat);
        if (sinFiltros) {
            return repository.findAll();
        }
        return repository.filtrar(
                esVacio(q)      ? "" : q,
                esVacio(status) ? "" : status,
                esVacio(cat)    ? "" : cat
        );
    }

    // ── Operaciones CRUD ───────────────────────────────────────────────────────

    /** Crea un nuevo evento a partir del DTO validado. */
    public Evento crear(EventoDTO dto) {
        Evento evento = new Evento();
        aplicarDatos(dto, evento);
        return repository.save(evento);
    }

    /** Actualiza un evento existente con los datos del DTO. */
    public Evento actualizar(Long id, EventoDTO dto) {
        Evento existente = buscarPorId(id);
        aplicarDatos(dto, existente);
        return repository.save(existente);
    }

    /** Elimina el evento con el ID dado. */
    public void eliminar(Long id) {
        buscarPorId(id); // valida que exista antes de borrar
        repository.deleteById(id);
    }

    /**
     * Copia los datos del DTO a la entidad Evento, resolviendo las
     * relaciones (categoría y lugar) y convirtiendo la fecha.
     */
    private void aplicarDatos(EventoDTO dto, Evento evento) {
        evento.setTitle(dto.getTitle());
        evento.setCategoria(resolverCategoria(dto.getCat()));
        evento.setLugar(resolverLugar(dto.getLoc(), dto.getCap()));
        evento.setFecha(parsearFecha(dto.getDate()));
        evento.setAtt(dto.getAtt());
        evento.setPrice(dto.getPrice());
        evento.setStatus(dto.getStatus());
        evento.setDesc(esVacio(dto.getDesc()) ? "Sin descripción." : dto.getDesc());
    }

    /**
     * Busca la categoría por nombre; si no existe, la crea automáticamente.
     */
    private Categoria resolverCategoria(String nombre) {
        return categoriaRepository.findByNombre(nombre)
                .orElseGet(() -> categoriaRepository.save(new Categoria(nombre)));
    }

    /**
     * Busca el lugar por nombre; si no existe, lo crea. En ambos casos
     * actualiza su capacidad con el valor recibido del formulario.
     */
    private Lugar resolverLugar(String nombre, int capacidad) {
        Lugar lugar = lugarRepository.findByNombre(nombre)
                .orElseGet(() -> new Lugar(nombre, capacidad));
        lugar.setCapacidad(capacidad);
        return lugarRepository.save(lugar);
    }

    /** Convierte el texto "yyyy-MM-ddTHH:mm" en un LocalDateTime. */
    private LocalDateTime parsearFecha(String texto) {
        return LocalDateTime.parse(texto);
    }

    // ── Estadísticas para el Dashboard ────────────────────────────────────────

    /**
     * Calcula métricas agregadas de todos los eventos.
     */
    public Map<String, Object> obtenerEstadisticas() {
        List<Evento> todos = repository.findAll();

        long totalEventos     = todos.size();
        long totalAsistentes  = todos.stream()
                                     .mapToLong(Evento::getAtt)
                                     .sum();
        double ventasTotales  = todos.stream()
                                     .mapToDouble(e -> e.getPrice() * e.getAtt())
                                     .sum();
        long eventosPendientes = todos.stream()
                                      .filter(e -> "Pendiente".equals(e.getStatus()))
                                      .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEventos",      totalEventos);
        stats.put("totalAsistentes",   totalAsistentes);
        stats.put("ventasTotales",     ventasTotales);
        stats.put("eventosPendientes", eventosPendientes);
        return stats;
    }

    // ── Utilidad ───────────────────────────────────────────────────────────────

    private boolean esVacio(String s) {
        return s == null || s.isBlank();
    }
}
