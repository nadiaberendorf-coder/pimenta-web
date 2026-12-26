# PIMENTA Estudios · web

Web de una sola página para PIMENTA Estudios (alquiler de estudio fotográfico en Congreso, CABA).

## Qué hay en cada lugar

- `js/datos.js` → **lo que más vas a tocar**: WhatsApp, Instagram, mail, Calendly, tour 360°, seña, **precios** y fecha del precio web.
- `index.html` → la web completa en una sola página (portada, estudio, todo incluido, tarifas, producciones, opiniones, eventos, reservar, preguntas, ubicación y contacto).
- `eventos.html` → la página de eventos (hasta 100 personas, todo incluido, presupuesto a medida). Se abre desde el menú y desde el bloque de eventos.
- La barra de arriba y el menú del celular están repetidos en las dos páginas: si cambiás un link, cambialo en las dos.
- Buscá `[completar` para ver lo que falta.
- `fotos/` → las fotos. Leé `fotos/LEEME.md`.
- `img/` → logo y favicon (el plano va dibujado dentro de `index.html`).
- `css/estilos.css` → colores y diseño. Los colores están arriba de todo.
- `letras/` y `css/letras.css` → las tipografías, guardadas en la propia web.
- `404.html` → lo que se ve si alguien entra a una dirección que no existe.
- `herramientas/escribir-precios.js` → copia los precios de `js/datos.js` adentro de `index.html` para que los lean los buscadores. Corre solo al publicar: los precios se siguen cambiando únicamente en `js/datos.js`.

## Dónde se ve

Dominio propio: https://pimentaestudios.com/ (dominio comprado en Canva, apuntado a GitHub Pages).
Cómo se publica: cada cambio en `main` se copia solo a la rama `gh-pages` (eso lo hace `.github/workflows/publicar.yml`), y GitHub Pages muestra esa rama en el dominio. No hay que tocar nada: guardás en main y en 2 minutos está en la web.

## Pendientes (en el orden que pidió Nadia)
1. Correcciones de diseño y fotos de la página principal (Nadia manda más; galería: cambiar algunas fotos).
2. Mobiliario: propuesta de cómo mostrar fotos del mobiliario y los equipos en "Todo incluido" (las fotos de producto están en el PDF de la web vieja).
3. ✓ Hecho (25/12/2026). Revisión celular, sección por sección.
4. ✓ Hecho (26/12/2026). Eventos: página completa, con un bloque por tipo. Falta: fotos de eventos reales (Nadia se las pidió a 4 personas: hacer seguimiento).
5. Logos de las marcas: los busca Claude en internet (hace falta habilitar internet en el entorno de la sesión) o Nadia sube archivos.
6. ✓ Hecho (15/12/2026). Dominio pimentaestudios.com: DNS en Canva → GitHub Pages, con HTTPS. Opcional: tildar "Enforce HTTPS" en Settings → Pages.
7. ✓ Hecho. Cada push a `main` publica solo (workflow → rama `gh-pages`). Se publica únicamente cuando Nadia dice "publicá".
8. Rutina automática de precios mensual: definir planilla, día y hora, después de publicar.
9. Fotos de recepción, cocina, privado y balcones (Nadia ya se agendó sacarlas).
10. Nombres reales para testimonios de WhatsApp si se vuelven a usar (hoy la web muestra solo 10 reseñas de Google).
11. Más adelante: sección propia para Noches PIMENTA. (Open Studio no existe más.)
12. Grabar un video corto del recorrido del estudio (vacío, con luz de mañana) para la portada: Nadia dijo que lo van a hacer más adelante.
13. Datos que solo sabe Nadia (la web y el formulario de reserva no coinciden, o falta el dato):
    - Cama: sale $35.000 (confirmado por Nadia el 25/12/2026; la web ya lo dice). Falta cambiarlo en la pregunta "CAMA…" de los 3 formularios de Calendly, que todavía dicen $30.000.
    - Infinito: la web ya lo explica. Falta corregirlo en los 4 formularios de Calendly: sumar el naranja y aclarar que otro color también sale $15.000 el metro.
    - Evento en Calendly: el link de los Términos está roto; sillones y proyector van incluidos. En los Términos, el depósito es $100.000 siempre.
    - Dónde se puede parar para bajar equipos.
    - Eventos: si el café, el té y el mate van incluidos (hoy la página no lo promete).
    - ✓ Respondido por Nadia y ya en la web (26/12/2026): sábanas, infinito, ascensor, mascotas, medios de pago, seña al cancelar, y en eventos cupo, horario, depósito, proyector, sillones y barra.
