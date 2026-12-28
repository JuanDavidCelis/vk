# Mejoras VoidKings Draft Lab

## Portada y reclutamiento
- Se añadió navegación y CTA para acceder directamente a Tryouts.
- Se creó una sección de reclutamiento con formulario validado en el navegador.
- La postulación se convierte en un mensaje listo para copiar y compartir por Discord.
- Se informa claramente que esta versión no almacena ni transmite solicitudes automáticamente.
- Se añadió diseño responsive para escritorio y móvil.

## Calidad y metadatos
- Se actualizaron el título, la descripción y los metadatos Open Graph.
- Se incorporó información estructurada de SportsOrganization sin inventar un dominio canónico.
- Se mejoraron estados accesibles y compatibilidad con preferencias de movimiento reducido.
- Se documentó el flujo de postulaciones en README.md.

## Validación
- `npm test`: 35 pruebas aprobadas.
- `node --check public/js/tryouts.js`: correcto.

## Pendiente para una siguiente fase
Para recibir solicitudes automáticamente se necesita definir un destino seguro: backend/API, base de datos o servicio de formularios, además de permisos para revisar y gestionar los datos personales.
