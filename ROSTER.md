# Roster oficial de VoidKings

La sección pública del roster se encuentra en `public/index.html`, dentro de `section#roster`.

## Jugadores registrados

| Jugador | Posición | Responsabilidad |
|---|---|---|
| VK Gutsi | TOP | Jugador |
| VK Kyro | JG | Líder · Shot caller principal |
| VK Mamby | MID | Líder comunicativo · Shot caller secundario |
| VK Kitty | MID | Jugador |
| VK DK | ADC | Jugador · Coach |
| VK Novato | SUPP | Soporte · Shot caller de apoyo |

## Añadir las fotografías

1. Crea la carpeta `public/media/roster/`.
2. Guarda las imágenes con estos nombres: `vk-gutsi.webp`, `vk-kyro.webp`, `vk-mamby.webp`, `vk-kitty.webp`, `vk-dk.webp` y `vk-novato.webp`.
3. En cada tarjeta de `public/index.html`, localiza el elemento `.vk-player-photo` y reemplaza sus elementos de placeholder (`vk-player-photo-orbit`, `vk-player-monogram`, `vk-player-photo-caption` y `vk-player-photo-index`) por:

```html
<img class="vk-player-photo-img" src="media/roster/vk-gutsi.webp" alt="VK Gutsi" loading="lazy">
```

4. Cambia el nombre de archivo y el texto alternativo para cada jugador.

Todas las fotografías comparten un marco 4:5, con `object-fit: cover`, de modo que mantendrán el mismo tamaño sin deformarse. En móviles, las tarjetas cambian a una disposición compacta horizontal.

## Actualizar la plantilla

Para cambiar un nombre, posición o responsabilidad, edita el texto de la tarjeta correspondiente. Si entra o sale un jugador, duplica o elimina un bloque `<article class="vk-player-card">` y mantén actualizado el contador `06` del encabezado.
