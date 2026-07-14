-- Datos iniciales de EventPro
-- Se ejecuta automáticamente al arrancar la aplicación.
-- Los campos fecha y descripcion usan los alias de columna definidos en la entidad.

INSERT INTO eventos (title, cat, fecha, loc, cap, att, price, status, descripcion) VALUES
('Tech Summit Lima 2026',         'Conferencia', '2026-04-15T09:00', 'Centro de Convenciones, Lima',  500,  432, 150.0, 'Activo',     'El mayor evento de tecnología del año en Lima. Speakers internacionales, workshops y networking.'),
('Festival de Jazz Miraflores',   'Concierto',   '2026-04-20T19:00', 'Parque Kennedy, Miraflores',    1200, 980, 80.0,  'Activo',     'Una noche mágica con los mejores exponentes del jazz latinoamericano.'),
('Workshop UX/UI Design',         'Taller',      '2026-04-28T10:00', 'Co-working Hub, San Isidro',    60,   55,  120.0, 'Pendiente',  'Aprende los fundamentos del diseño centrado en el usuario con Figma.'),
('Feria Gastronómica Mistura Jr.','Feria',       '2026-05-02T12:00', 'Parque de la Exposición, Lima', 3000, 0,   30.0,  'Pendiente',  'Celebración anual de la gastronomía peruana con más de 200 expositores.'),
('Data Science Bootcamp',         'Seminario',   '2026-03-10T08:00', 'PUCP, Lima',                   150,  148, 200.0, 'Finalizado', 'Programa intensivo de 3 días en ciencia de datos, ML e IA aplicada.'),
('Startup Connect Networking',    'Networking',  '2026-04-22T18:30', 'WeWork San Isidro',             80,   62,  0.0,   'Activo',     'Conecta con founders, inversores y mentores del ecosistema emprendedor peruano.'),
('Cumbre de Innovación 2026',     'Conferencia', '2026-05-15T08:00', 'Hotel Westin, Lima',            800,  0,   250.0, 'Pendiente',  'Líderes empresariales e innovadores comparten visiones sobre el futuro.'),
('Indie Music Night Vol.3',       'Concierto',   '2026-02-14T20:00', 'La Noche de Barranco',         200,  198, 50.0,  'Finalizado', 'Noche de música indie con bandas emergentes peruanas.'),
('Taller de Fotografía Urbana',   'Taller',      '2026-04-12T15:00', 'Barranco, Lima',               25,   18,  90.0,  'Activo',     'Recorre Barranco mientras aprendes técnicas de fotografía callejera.'),
('Seminario Legal Tech',          'Seminario',   '2026-05-08T09:00', 'Colegio de Abogados, Lima',    200,  0,   180.0, 'Pendiente',  'IA, contratos inteligentes y ciberseguridad en el mundo legal.'),
('Expo Construcción Perú',        'Feria',       '2026-01-20T09:00', 'Jockey Plaza, Lima',           5000, 4800,20.0,  'Finalizado', 'La feria de construcción y arquitectura más grande del país.'),
('Marketing Digital Summit',      'Conferencia', '2026-05-25T09:00', 'Lima Convention Center',       600,  0,   160.0, 'Pendiente',  'Tendencias y herramientas de marketing digital para 2026.');
