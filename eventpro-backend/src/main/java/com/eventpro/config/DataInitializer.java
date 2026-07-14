package com.eventpro.config;

import com.eventpro.model.Categoria;
import com.eventpro.model.Evento;
import com.eventpro.model.Lugar;
import com.eventpro.model.Usuario;
import com.eventpro.repository.CategoriaRepository;
import com.eventpro.repository.EventoRepository;
import com.eventpro.repository.LugarRepository;
import com.eventpro.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Carga los datos iniciales SOLO si la base de datos está vacía.
 * Crea primero las categorías y los lugares, y luego los eventos
 * enlazados a ambos, demostrando las relaciones entre las tres tablas.
 * También crea los usuarios de acceso (Spring Security).
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private EventoRepository repository;
    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private LugarRepository lugarRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // ── Usuarios (Spring Security) — solo si aún no existen ───────────────────
        if (usuarioRepository.count() == 0) {
            usuarioRepository.save(new Usuario(
                    "admin", passwordEncoder.encode("admin123"), "ADMIN"));
            usuarioRepository.save(new Usuario(
                    "usuario", passwordEncoder.encode("usuario123"), "USER"));
        }

        if (repository.count() > 0) return; // ya hay eventos, no recargar

        // ── 1. Categorías (lado "uno") ───────────────────────────────────────────
        Categoria conferencia = categoriaRepository.save(new Categoria("Conferencia"));
        Categoria concierto   = categoriaRepository.save(new Categoria("Concierto"));
        Categoria taller       = categoriaRepository.save(new Categoria("Taller"));
        Categoria feria        = categoriaRepository.save(new Categoria("Feria"));
        Categoria seminario   = categoriaRepository.save(new Categoria("Seminario"));
        Categoria networking  = categoriaRepository.save(new Categoria("Networking"));

        // ── 2. Lugares (la capacidad es propiedad del recinto) ───────────────────
        Lugar centroConv  = lugarRepository.save(new Lugar("Centro de Convenciones, Lima",  500));
        Lugar parqueKenn  = lugarRepository.save(new Lugar("Parque Kennedy, Miraflores",    1200));
        Lugar coworking   = lugarRepository.save(new Lugar("Co-working Hub, San Isidro",    60));
        Lugar parqueExpo  = lugarRepository.save(new Lugar("Parque de la Exposición, Lima", 3000));
        Lugar pucp        = lugarRepository.save(new Lugar("PUCP, Lima",                    150));
        Lugar wework      = lugarRepository.save(new Lugar("WeWork San Isidro",             80));
        Lugar westin      = lugarRepository.save(new Lugar("Hotel Westin, Lima",            800));
        Lugar noche       = lugarRepository.save(new Lugar("La Noche de Barranco",          200));
        Lugar barranco    = lugarRepository.save(new Lugar("Barranco, Lima",               25));
        Lugar colegioAbog = lugarRepository.save(new Lugar("Colegio de Abogados, Lima",     200));
        Lugar jockey      = lugarRepository.save(new Lugar("Jockey Plaza, Lima",            5000));
        Lugar limaConv    = lugarRepository.save(new Lugar("Lima Convention Center",        600));

        // ── 3. Eventos enlazados a su categoría y lugar (lado "muchos") ──────────
        repository.save(new Evento("Tech Summit Lima 2026",          conferencia, centroConv,  LocalDateTime.parse("2026-04-15T09:00"), 432, 150.0, "Activo",     "El mayor evento de tecnología del año en Lima. Speakers internacionales, workshops y networking."));
        repository.save(new Evento("Festival de Jazz Miraflores",    concierto,   parqueKenn,  LocalDateTime.parse("2026-04-20T19:00"), 980, 80.0,  "Activo",     "Una noche mágica con los mejores exponentes del jazz latinoamericano."));
        repository.save(new Evento("Workshop UX/UI Design",          taller,      coworking,   LocalDateTime.parse("2026-04-28T10:00"), 55,  120.0, "Pendiente",  "Aprende los fundamentos del diseño centrado en el usuario con Figma."));
        repository.save(new Evento("Feria Gastronómica Mistura Jr.", feria,       parqueExpo,  LocalDateTime.parse("2026-05-02T12:00"), 0,   30.0,  "Pendiente",  "Celebración anual de la gastronomía peruana con más de 200 expositores."));
        repository.save(new Evento("Data Science Bootcamp",          seminario,   pucp,        LocalDateTime.parse("2026-03-10T08:00"), 148, 200.0, "Finalizado", "Programa intensivo de 3 días en ciencia de datos, ML e IA aplicada."));
        repository.save(new Evento("Startup Connect Networking",     networking,  wework,      LocalDateTime.parse("2026-04-22T18:30"), 62,  0.0,   "Activo",     "Conecta con founders, inversores y mentores del ecosistema emprendedor peruano."));
        repository.save(new Evento("Cumbre de Innovación 2026",      conferencia, westin,      LocalDateTime.parse("2026-05-15T08:00"), 0,   250.0, "Pendiente",  "Líderes empresariales e innovadores comparten visiones sobre el futuro."));
        repository.save(new Evento("Indie Music Night Vol.3",        concierto,   noche,       LocalDateTime.parse("2026-02-14T20:00"), 198, 50.0,  "Finalizado", "Noche de música indie con bandas emergentes peruanas."));
        repository.save(new Evento("Taller de Fotografía Urbana",    taller,      barranco,    LocalDateTime.parse("2026-04-12T15:00"), 18,  90.0,  "Activo",     "Recorre Barranco mientras aprendes técnicas de fotografía callejera."));
        repository.save(new Evento("Seminario Legal Tech",           seminario,   colegioAbog, LocalDateTime.parse("2026-05-08T09:00"), 0,   180.0, "Pendiente",  "IA, contratos inteligentes y ciberseguridad en el mundo legal."));
        repository.save(new Evento("Expo Construcción Perú",         feria,       jockey,      LocalDateTime.parse("2026-01-20T09:00"), 4800,20.0,  "Finalizado", "La feria de construcción y arquitectura más grande del país."));
        repository.save(new Evento("Marketing Digital Summit",       conferencia, limaConv,    LocalDateTime.parse("2026-05-25T09:00"), 0,   160.0, "Pendiente",  "Tendencias y herramientas de marketing digital para 2026."));
    }
}
