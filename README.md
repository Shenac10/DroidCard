DroidCard

DroidCard is a web-based editor for creating customizable osu!droid score cards. It combines manual editing with optional integrations for importing player, score and beatmap information.

DroidCard es un editor web para crear tarjetas personalizadas de puntuaciones de osu!droid. Combina la edición manual con integraciones opcionales para importar información de jugadores, puntuaciones y mapas.

Website / Sitio web: https://shenac10.github.io/DroidCard/

---

English

Features

Player and score integration

- Search for any osu!droid player by username or UID.
- Import available profile information, including avatar, country, rankings and PP.
- Browse recent scores and load more results through pagination.
- Filter loaded score history by beatmap name.
- Select a score and import its available information:
  - Rank and mods.
  - Score, accuracy and max combo.
  - PP and hit counts (300, 100, 50 and misses).
  - Date and beatmap filename.
- Retrieve score mods separately when leaderboard data is available.

Beatmap integration

- Look up beatmap information through the Hinai mirror using the beatmap MD5.
- Import available metadata, including title, artist, mapper and status.
- Load available difficulty information, such as length, BPM, object count and star rating.
- Load the beatmapset background when available.
- Manage multiple difficulties, including their colors, selection, order and removal.

Customization

- Edit imported information manually.
- Upload custom player avatars and backgrounds.
- Choose the background display mode and adjust blur and darkness.
- Customize the accent color.
- Show or hide individual statistics and adjust their sizes.
- Apply custom CS speed, with adjusted BPM and duration display.
- Choose between five card styles, including Fusion (a mix of Banner and cpol, made for YouTube thumbnails).
- Preview the card while editing.
- Export the finished card as a 1920 × 1080 PNG.

External data availability

DroidCard uses external osu!droid and Hinai services. Their responses may be incomplete or unavailable, so some information—such as mods, beatmap metadata or background images—might not load for every score. Imported fields remain editable, and manual editing is available as a fallback.

Tech stack

- React
- TypeScript
- Vite
- osu!droid API
- Hinai beatmap mirror

---

Español

Características

Integración de jugadores y puntuaciones

- Buscar cualquier jugador de osu!droid mediante su nombre de usuario o UID.
- Importar información disponible del perfil, incluyendo avatar, país, posiciones en rankings y PP.
- Consultar puntuaciones recientes y cargar más resultados mediante paginación.
- Filtrar el historial cargado por nombre del beatmap.
- Seleccionar una puntuación e importar su información disponible:
  - Rango y mods.
  - Puntuación, precisión y combo máximo.
  - PP y cantidad de golpes (300, 100, 50 y fallos).
  - Fecha y nombre del archivo del beatmap.
- Obtener los mods de una puntuación por separado cuando los datos del leaderboard están disponibles.

Integración de beatmaps

- Buscar información de beatmaps mediante el mirror de Hinai utilizando el MD5 del beatmap.
- Importar metadatos disponibles, como título, artista, mapper y estado.
- Cargar información de las dificultades, como duración, BPM, cantidad de objetos y estrellas.
- Cargar el fondo del beatmapset cuando esté disponible.
- Administrar múltiples dificultades, incluyendo sus colores, selección, orden y eliminación.

Personalización

- Editar manualmente la información importada.
- Subir avatares personalizados y fondos.
- Elegir el modo de visualización del fondo y ajustar el desenfoque y la oscuridad.
- Personalizar el color de acento.
- Mostrar u ocultar estadísticas individuales y modificar sus tamaños.
- Aplicar velocidad CS personalizada, con ajustes en el BPM y la duración.
- Elegir entre cinco estilos de tarjeta, entre ellos Fusión (mezcla de Banner y cpol, pensada para miniaturas de YouTube).
- Visualizar una vista previa de la tarjeta mientras se edita.
- Exportar la tarjeta terminada como PNG de 1920 × 1080.

Disponibilidad de datos externos

DroidCard utiliza servicios externos de osu!droid y Hinai. Sus respuestas pueden estar incompletas o no estar disponibles, por lo que algunos datos —como los mods, los metadatos de beatmaps o las imágenes de fondo— podrían no cargarse para todas las puntuaciones. Los campos importados siguen siendo editables y también existe la posibilidad de introducir información manualmente.

Tecnologías utilizadas

- React
- TypeScript
- Vite
- API de osu!droid
- Mirror de beatmaps Hinai

---

Credits / Créditos

Original design / Diseño original: @RamosMJ (used with permission / utilizado con permiso).

Development / Desarrollo: @Shenac10.