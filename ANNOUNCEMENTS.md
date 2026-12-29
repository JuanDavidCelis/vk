# Publicar novedades y resultados de VoidKings

La sección **Actualidad competitiva** de la portada se encuentra en `public/index.html`, dentro de `section#actualidad`.

## Cambiar el anuncio destacado

1. Copia la nueva gráfica a `public/media/` en formato WebP, JPG o PNG.
2. En `public/index.html`, localiza `section#actualidad` y actualiza el artículo `article.vk-news-card`.
3. Actualiza también el enlace `a.vk-team-last` de la cabecera (último resultado). Cambia la imagen, su texto alternativo, la fecha (`time[datetime]`), el torneo, el rival, el resultado y el resumen.
4. Conserva el atributo `aria-label` del marcador actualizado para que el resultado también sea accesible para lectores de pantalla.

## Añadir un anuncio anterior al historial

Duplica el bloque `article.vk-news-card` dentro de `section#actualidad` y colócalo debajo del anuncio más reciente. Utiliza el mismo diseño para resultados de otras series o anuncios de próximos enfrentamientos. Para un próximo partido, cambia el estado visual `RESULTADO FINAL` por `PRÓXIMO ENFRENTAMIENTO` y no muestres un marcador que todavía no exista.

## Primer anuncio cargado

- Torneo: El Rey de la Colina 2.
- Rival: Silent Ascension.
- Resultado: VoidKings 2–0 Silent Ascension.
- Fecha publicada en portada: 14 de diciembre de 2026.
- Gráfica: `public/media/el-rey-de-la-colina-2-silent-ascension.webp`.
