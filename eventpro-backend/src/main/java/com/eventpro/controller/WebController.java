package com.eventpro.controller;

import com.eventpro.model.Evento;
import com.eventpro.service.EventoService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

/**
 * Controlador WEB (no REST) que renderiza vistas del lado del servidor
 * con THYMELEAF.
 *
 * A diferencia de EventoController (que devuelve JSON), este controlador
 * devuelve el NOMBRE de una plantilla HTML de Thymeleaf. Spring inyecta
 * los datos en el modelo y Thymeleaf genera el HTML final en el servidor.
 *
 *   GET /panel  →  plantilla templates/panel.html (reporte de eventos)
 */
@Controller
public class WebController {

    private final EventoService eventoService;

    public WebController(EventoService eventoService) {
        this.eventoService = eventoService;
    }

    @GetMapping("/panel")
    public String panel(Model model) {
        List<Evento> eventos = eventoService.listarTodos();

        model.addAttribute("eventos", eventos);
        model.addAttribute("totalEventos", eventos.size());
        model.addAttribute("totalAsistentes",
                eventos.stream().mapToLong(Evento::getAtt).sum());
        model.addAttribute("appNombre", "EventPro");

        return "panel"; // → src/main/resources/templates/panel.html
    }
}
