# Agenda Muebles Fran

Calendario mensual compartido para apuntar **entregas, tomas de medidas, reparaciones y visitas a tienda**. Todo se ve de un vistazo en el mes. Se instala en el móvil como una app (PWA) y también funciona desde el navegador del ordenador.

- **App:** HTML, CSS y JavaScript, sin programas que instalar. Se publica con GitHub Pages.
- **Datos y usuarios:** Firebase (Firestore + acceso con email y contraseña).
- Mientras `config.js` no tenga los datos de Firebase, la app funciona en **modo demostración**, con datos guardados solo en ese navegador.

Cómo ponerla en marcha y cómo usarla: ver [LEERME.md](LEERME.md).

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html`, `styles.css`, `app.js` | La app |
| `config.js` | Datos de Firebase, personas (con color y nombre corto) y tipos de cita |
| `firestore.rules` | Quién puede leer y escribir citas (lista de emails) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Lo necesario para instalarla como app |
| `firebase.json` | Para subir las reglas con la herramienta de Firebase (opcional) |

## Fiestas (para quien programe recuentos o el paso a Excel)

Las fiestas se guardan en la misma colección `citas`, con los mismos campos, y `tipo` = `"Fiesta mañana"`, `"Fiesta tarde"` o `"Fiesta día completo"` (sin horas ni cliente). **No son trabajo:** cualquier recuento o exportación (por ejemplo, entregas a Excel) debe filtrar por `tipo === "Entrega"` o descartarlas con `esFiesta()` de `config.js`.
