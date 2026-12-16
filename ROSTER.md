# Roster oficial de VoidKings

La sección pública del roster está en `public/index.html`, dentro de `section#roster`. Los seis perfiles se presentan en una sola fila en escritorio amplio y en una tira horizontal deslizable en móvil. Cada perfil contiene carril, responsabilidad y una leyenda breve.

## Jugadores

| Jugador | Posición | Responsabilidad | Identidad del perfil |
|---|---|---|---|
| VK Gutsi | TOP · Barón | Jugador | Tanques imparables |
| VK Kyro | JG · Jungla | Líder · Shot caller principal | Jungla versátil; marca el ritmo del equipo |
| VK Mamby | MID | Líder comunicativo · Shot caller secundario | La voz que conecta el mapa |
| VK Kitty | MID | Jugador | Otra carta para el carril central |
| VK DK | ADC | Jugador · Coach | Precisión en carril; visión en draft |
| VK Novato | SUPP | Soporte · Shot caller de apoyo | El enlace de la composición |

## Dónde colocar las fotografías

Guarda las imágenes en **`public/media/roster/`**. Esa carpeta ya está creada en el proyecto. No las coloques directamente en `public/media/` ni necesitas modificar el HTML.

El cargador busca automáticamente estas extensiones: `.webp`, `.jpg`, `.jpeg` y `.png`, en ese orden. La búsqueda se realiza con una precarga independiente para que las imágenes funcionen aunque el elemento visual comience oculto. Las rutas se resuelven desde la raíz pública del sitio. Usa uno de estos nombres por jugador:

| Jugador | Nombre del archivo |
|---|---|
| VK Gutsi | `vk-gutsi.webp` |
| VK Kyro | `vk-kyro.webp` |
| VK Mamby | `vk-mamby.webp` |
| VK Kitty | `vk-kitty.webp` |
| VK DK | `vk-dk.webp` |
| VK Novato | `vk-novato.webp` |

Si tu foto está en JPEG, por ejemplo, puedes guardarla como `vk-dk.jpeg`; el sistema la encontrará sin cambiar el código. Mantén los nombres en minúsculas exactamente como aparecen en la tabla.

## Recomendaciones de fotografía

- Formato vertical 4:5 recomendado.
- 800 × 1000 px o más.
- WebP/JPG optimizado, idealmente menos de 500 KB por imagen.
- Una foto individual por jugador.
- La tarjeta usa `object-fit: cover`, por lo que todas las fotos tendrán el mismo tamaño sin deformarse.

## Cambiar las leyendas

Edita las clases `.vk-player-slogan` y `.vk-player-quote` en la tarjeta del jugador dentro de `public/index.html`. Mantén la leyenda corta y la descripción en una o dos frases.
