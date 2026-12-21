ULTRON AI — primera PWA para Android

IMPORTANTE
Esta es una primera versión funcional de interfaz y comandos locales. NO incluye todavía un modelo de IA generativa local. No necesita cuenta ni clave API. Las notas se guardan en el almacenamiento del navegador de este dispositivo.

INSTALACIÓN EN HONOR MAGIC 6 LITE
Una PWA necesita servirse desde HTTPS para que el modo sin conexión y la instalación funcionen bien. La forma más sencilla desde el teléfono es publicar esta carpeta en un servicio de alojamiento estático HTTPS, por ejemplo GitHub Pages.

PASOS GENERALES
1. Descargá y extraé ultron_pwa.zip.
2. En GitHub, creá un repositorio nuevo llamado ultron-pwa. No publiques datos personales.
3. Subí los archivos de esta carpeta a la raíz del repositorio.
4. En Settings > Pages, elegí Deploy from a branch, seleccioná main y /root, y guardá.
5. Esperá a que GitHub Pages muestre la dirección HTTPS del sitio.
6. Abrí esa dirección en Chrome en tu Honor.
7. Menú ⋮ > Añadir a pantalla principal / Instalar aplicación.

PRUEBAS
- Escribí: ayuda
- Escribí: ¿Qué hora es?
- Escribí: anotá probar Ultron
- Escribí: mis notas

LIMITACIONES
- El reconocimiento de voz depende del navegador y puede requerir internet.
- La voz de salida usa la síntesis de voz del sistema.
- No puede controlar libremente otras aplicaciones ni cambiar ajustes protegidos de Android.
- Para conectar un modelo de IA local real hará falta integrar un runtime compatible con Android y descargar un modelo; el tamaño y la velocidad dependerán del dispositivo. Esta versión no afirma tener esa función todavía.

SEGURIDAD
No agregues claves privadas ni tokens a los archivos públicos del sitio. No uses comandos que borren archivos o cambien ajustes del sistema.
