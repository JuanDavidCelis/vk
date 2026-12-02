# VoidKings Draft Lab · prueba local de builds

Esta versión conserva el draft original y añade una consulta de builds/runas de WildRiftMeta mediante un servidor local Node.js. No requiere Vercel ni credenciales.

## Requisitos
- Node.js 20 o superior.
- Conexión a internet para consultar WildRiftMeta.

## Ejecutar
1. Descomprime la carpeta.
2. Abre una terminal dentro de `voidkings-meta-local`.
3. Ejecuta `npm start`.
4. Abre `http://localhost:4173`.
5. Selecciona un campeón en el draft y pulsa **Consultar build y runas**.
6. Para descargar/actualizar los datos de todos los campeones, pulsa **Actualizar datos** dentro del panel. El proceso puede tardar varios minutos.

Los datos se guardan localmente en `data/wildriftmeta-builds.json`. También puedes ejecutar `npm run sync` para sincronizar desde terminal.

## Alcance de esta prueba
- El catálogo de campeones se obtiene del directorio `/builds/` de WildRiftMeta.
- Cada página de campeón se consulta una vez y se separan las secciones por posición.
- Se conservan los datos previos cuando una página falla.
- La extracción depende de la estructura HTML pública de WildRiftMeta. Si el sitio cambia su marcado, será necesario ajustar el parser.
- La página de build puede mostrar un parche o fecha distinta al índice general. El prototipo muestra los metadatos que encuentre en cada página y no inventa datos ausentes.
- Esto es una prueba local: no hay cron, Vercel Blob ni despliegue automático todavía.
