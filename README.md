# VoidKings

Sitio del equipo competitivo de Wild Rift (roster, resultados, scrims y tryouts). Como herramienta interna incluye Draft Lab, con modo Torneo, modo Clasificatoria, análisis de composiciones y consulta de builds/runas.

## Requisitos

- Node.js 20 o superior.
- Conexión a internet para consultar Data Dragon y WildRiftMeta.

## Ejecutar en local

1. Descomprime el proyecto.
2. Abre una terminal dentro de `voidkings-meta-local`.
3. Ejecuta `npm install` solo si añades dependencias (el proyecto no necesita paquetes npm para iniciar).
4. Ejecuta `npm start`.
5. Abre `http://localhost:4173`.

También puedes entrar directamente a `/tournament` o `/ranked`. El servidor local publica las páginas y recursos desde `public/`.

## Modos

### Torneo

- Series BO1, BO3 y BO5.
- Draft de Torneo en cuatro fases: bans iniciales (3 por equipo), primera fase de picks (3 por equipo), segunda fase de bans (2 por equipo) y picks finales (2 por equipo).
- Orden de turnos de Torneo: B-R-B-R-B-R / B-R-R-B-B-R / R-B-R-B / R-B-B-R.
- Clasificatoria conserva su registro flexible de cinco bans por equipo y selección manual del lado al que se registra cada ban.
- Fearless Draft entre partidas.
- Cambio de lado, temporizador, historial, marcador, deshacer e importación/exportación de series.

### Clasificatoria

- Draft completo de 20 acciones.
- Selección del lado azul o rojo para el equipo propio.
- Registro manual de las acciones de ambos equipos, incluidos los turnos del rival.
- Sugerencias, counters, sinergias y picks por completar la composición.
- Deshacer, reiniciar, importar y exportar el draft.

Los dos modos guardan su estado por separado en el almacenamiento local del navegador.

## Motor de recomendaciones

El módulo compartido `public/js/recommendations.js` calcula sugerencias para ambos modos:

- **Mejor pick:** prioriza counters directos registrados, rol natural, equilibrio de daño, frontline, iniciación, protección y flexibilidad.
- **First Pick:** recomienda aperturas flexibles y muestra hasta tres planes de composición para no revelar la línea demasiado pronto.
- **Last Pick:** identifica el rol pendiente con mejor ventaja directa registrada y adapta el plan de composición al último espacio. Si el catálogo no acredita un counter, la interfaz lo indica y no inventa una ventaja.
- **Bans:** combina picks repetidos del rival en la serie, amenazas contra nuestra composición proyectada y campeones flex. Las tasas de WR/ban locales del parche 7.3f tienen peso secundario porque no son estadísticas en vivo.

Las puntuaciones son índices de prioridad/ajuste, no probabilidades de victoria. Las recomendaciones distinguen cuatro niveles: **COUNTER DIRECTO** (relación publicada por Wild Rift Meta), **COUNTER LOCAL** (referencia táctica del equipo), **COUNTER INDIRECTO** (interacción inferida por arquetipos, no una estadística oficial) y **ALTERNATIVA POR ROL** (opción natural cuando no hay evidencia suficiente). El motor comprueba cobertura del roster completo; si falta una relación oficial, ofrece una respuesta táctica claramente etiquetada en vez de presentar una inferencia como dato del sitio.

Para actualizar los enfrentamientos publicados por Wild Rift Meta ejecuta `npm run sync:counters` desde un equipo con acceso a internet. El sincronizador lee el índice localizado `/es-419/counters/` y recorre las dos vistas de cada perfil (`countered-by` y `counters`). Guarda por separado las relaciones, el parche y la fecha de actualización de cada vista en `data/wildriftmeta-counters.json`. El índice español consultado el 14 de diciembre de 2026 expone 137 fichas de matchup, mientras que el footer del sitio anuncia 143 campeones en el roster global; el sincronizador vuelve a calcular ambos conteos en cada ejecución y no asume que todos tengan ficha de counters. Si alguna página no carga o cambia su HTML, el resultado se marca como parcial y conserva los últimos datos válidos. La portada de cada modo muestra la cobertura de la sincronización. Ejecuta `npm test` después de actualizar la caché y antes del push.

Para ejecutar las pruebas del motor:

```bash
npm test
```

## Builds y runas

La consulta de builds utiliza el endpoint `/api/build` y una copia local de `data/wildriftmeta-builds.json`. Para actualizar el catálogo desde un entorno local ejecuta `npm run sync`. La extracción depende del HTML público de WildRiftMeta, por lo que puede requerir ajustes si el sitio cambia su estructura.

En Vercel, el sistema de archivos desplegado es de solo lectura. Por eso `/api/sync` devuelve un mensaje explícito y no intenta guardar cambios dentro de la función. Actualiza el archivo de datos localmente con `npm run sync` y vuelve a desplegar el proyecto para publicar esa versión de la caché.

## Despliegue en Vercel

El proyecto está preparado para desplegarse desde la raíz del repositorio mediante `vercel.json`. Conserva las carpetas `public/`, `api/` y `data/` al subir los cambios. Las rutas amigables `/tournament` y `/ranked` sirven sus respectivas páginas.

## Créditos y alcance

- Datos e imágenes de campeones: Riot Data Dragon.
- Builds y runas: WildRiftMeta.
- Proyecto independiente, no afiliado ni patrocinado por Riot Games.

## Actualidad competitiva de la portada

La sección de anuncios y resultados está en `public/index.html` (`section#actualidad`). Las instrucciones para publicar nuevos enfrentamientos, resultados y anuncios están en [`ANNOUNCEMENTS.md`](ANNOUNCEMENTS.md). Las gráficas de actualidad se guardan en `public/media/`. Las fotografías individuales del roster se guardan en `public/media/roster/`; consulta [`ROSTER.md`](ROSTER.md) para los nombres de archivo y formatos admitidos.


## Postulaciones a tryouts

La portada incluye el apartado `#tryouts` con un formulario de reclutamiento. La información se valida en el navegador y se convierte en un mensaje listo para copiar y compartir con el equipo en Discord. Esta versión no almacena postulaciones ni las envía a un servidor: el usuario debe compartir el mensaje manualmente desde Discord. Para recibir solicitudes automáticamente en una base de datos o panel privado, será necesario conectar un backend y definir quién tendrá acceso a los datos.
