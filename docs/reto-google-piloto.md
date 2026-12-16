# Piloto: acceso opcional con Google al reto MPA

No instalar en producción ni asignar sus dominios. El piloto solo habilita OAuth cuando VERCEL_ENV=preview; usa firmas y registros separados del juego real. El registro sin Google sigue disponible. El acceso a la página sigue protegido por la clave del reto y el límite de jugadores sigue aplicando.

1. En Vercel, seleccionar el preview estable de la rama `reto-google-piloto`. No usar la URL individual que cambia con cada compilación.
2. En un proyecto existente autorizado de Google Cloud, preparar una aplicación OAuth tipo Web y agregar únicamente la URL de callback de ese preview:
   `https://<dominio-estable-del-preview>/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/registro/google/callback`
3. Si la aplicación de Google está en modo Pruebas, agregar solo las cuentas de las personas que probarán. En Vercel, únicamente para esa rama Preview, configurar `MPA_GOOGLE_PREVIEW_ORIGIN` sin barra final, `MPA_GOOGLE_CLIENT_ID` y `MPA_GOOGLE_CLIENT_SECRET` como secreto. No guardar credenciales en Git ni pedir que se envíen por chat.
4. Mantener Blob privado. El piloto usa otro prefijo y nunca copia fichas reales. Si se prueba un paso del juego, usar una ficha de prueba.
5. Probar: la clave sigue siendo necesaria; cancelar Google no registra; confirmar Google no ocupa cupo hasta elegir y guardar la ficha; misma cuenta en otro navegador recupera la misma ficha y su progreso; otra cuenta no la recupera; un registro sin Google sigue funcionando. Revisar ambos idiomas y el estado de cupo lleno. No configurar un grupo de WhatsApp real para la prueba.

Se solicita el alcance OpenID, sin acceso a Gmail, Drive u otros permisos. La única asociación guardada es un identificador derivado; no se guarda correo ni se muestran datos de Google a otros jugadores. No se vinculan automáticamente fichas que ya existen.
Referencia: https://developers.google.com/identity/openid-connect/openid-connect
