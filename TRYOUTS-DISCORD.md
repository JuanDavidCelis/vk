# Configuración de postulaciones de VoidKings

El formulario envía las postulaciones directamente a un webhook privado de Discord. No se debe pegar la URL del webhook en el frontend ni publicarla en el repositorio.

## Configurar el canal

1. En Discord, abra **Ajustes del servidor → Integraciones → Webhooks**.
2. Cree un webhook nuevo y seleccione el canal **📝・tryouts** como destino.
3. Copie la URL del webhook.
4. En el proyecto de Vercel, abra **Settings → Environment Variables**.
5. Cree `DISCORD_TRYOUT_WEBHOOK_URL` y pegue la URL como valor. Habilítela para Production y Preview según corresponda.
6. Guarde el cambio y vuelva a desplegar el proyecto.

Para desarrollo local, defina la misma variable en el entorno donde ejecute `npm start`. No añada la URL a archivos versionados.

Si la variable no está configurada, el formulario informa que el canal aún no está disponible; no muestra un falso mensaje de éxito.
