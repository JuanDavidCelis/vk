# VoidKings Draft Lab

Suite web competitiva para preparar drafts de Wild Rift. Incluye modo Torneo, modo Clasificatoria, análisis de composiciones y consulta de builds/runas.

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
- Registro de picks y bans en el orden del draft.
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

Las puntuaciones son índices de prioridad/ajuste, no probabilidades de victoria. Las etiquetas **COUNTER DIRECTO** y **RESPUESTA DE COMP** se mantienen separadas: una relación explícita del catálogo no es lo mismo que una respuesta inferida por arquetipo. El catálogo de relaciones directas incluido en `public/js/data.js` es parcial; cuando no exista una relación registrada, el sitio debe mostrarlo como tal.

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
