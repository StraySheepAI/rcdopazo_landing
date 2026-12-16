# Acceso Google y registro privado del reto

La rama de prueba usa un registro y una clave de jugador separados del grupo real. En producción, activar solo cuando todas las pruebas estén aprobadas.

- Google Auth Platform: cliente OAuth Web, modo pruebas y cuentas autorizadas, callback exacto `<origen>/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/registro/google/callback`. Ámbitos OpenID y correo. No se pide acceso a Gmail ni a Drive de participantes.
- Cuenta de servicio: habilitar Sheets API y dar permiso de edición a esa identidad exclusivamente en la planilla privada del reto. No se necesita acceso a otras carpetas ni delegación organizacional.
- En Vercel registrar MPA_GOOGLE_CLIENT_ID y MPA_GOOGLE_CLIENT_SECRET, MPA_GOOGLE_PREVIEW_ORIGIN (para preview), MPA_GOOGLE_SHEET_ID, MPA_GOOGLE_SHEETS_CLIENT_EMAIL y MPA_GOOGLE_SHEETS_PRIVATE_KEY. Mantener secretos fuera de Git y chats. Usar un alias estable de preview.
- Hoja privada: los encabezados están en la fila 1. Usar vistas de filtro, no ordenar ni insertar filas del registro técnico. Las altas de preview se escriben solo en Pruebas; producción solo en Registro. El correo verificado nunca sale en el tablero ni en el CSV de fichas.
- Pruebas: entrar como participante nuevo, clave correcta, Google, elegir ficha y apodo. Confirmar una fila en Pruebas. Volver con la misma cuenta, confirmar una sola fila y mismo avance. Una cuenta diferente no recupera la ficha. Confirmar registro bloqueado sin Google y que las fichas preexistentes pueden recuperar su avance con su código privado.
- Para producción: conservar las fichas preexistentes. Usar MPA_GOOGLE_ORIGIN y MPA_GOOGLE_REQUIRED=1 únicamente después de verificar el cliente productivo, el acceso controlado al documento y el flujo completo. No publicar ni activar con credenciales faltantes.
