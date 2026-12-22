# Agenda Muebles Fran: cómo ponerla en marcha

Es un calendario mensual compartido donde se ven todas las entregas, medidas, reparaciones y visitas a tienda de un vistazo. Se instala en el móvil como una app y también se abre desde el ordenador.

Los datos se guardan en **Firebase**, un servicio de Google. La cuenta es tuya y el plan gratuito es más que suficiente para 3 personas.

---

## Paso 1. Crear el proyecto en Firebase (5 min)

1. Entra en https://console.firebase.google.com con tu cuenta de Google.
2. Pulsa **Crear un proyecto**, llámalo `agenda-mueblesfran` y desactiva Google Analytics (no hace falta).
3. Dentro del proyecto, pulsa el icono **</>** (Web) para añadir una app web. Ponle de nombre "Agenda" y marca **"Configurar también Firebase Hosting"**.
4. Te mostrará un bloque así:
   ```
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "agenda-mueblesfran.firebaseapp.com",
     ...
   };
   ```
   **Copia ese bloque y pásamelo.** No es una contraseña: sirve para saber a qué proyecto conectarse.

## Paso 2. Activar el acceso con email y contraseña (2 min)

1. Menú **Compilación → Authentication → Comenzar**.
2. En **Método de acceso**, activa **Correo electrónico/contraseña** (solo la primera opción).
3. En la pestaña **Usuarios**, pulsa **Agregar usuario** tres veces: tú, Vanesa y José Antonio, cada uno con su email y una contraseña.
   - La contraseña puede ser sencilla, sin mayúsculas ni símbolos. **Firebase solo exige un mínimo de 6 caracteres**, y eso no se puede quitar.
4. En **Configuración → Acciones del usuario**, desmarca **"Habilitar creación (registro)"**. Así nadie de fuera puede crearse una cuenta.

## Paso 3. Crear la base de datos (2 min)

1. Menú **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: **europe-southwest1 (Madrid)**. Elige **modo de producción**.
3. En la pestaña **Reglas**, pega el contenido del archivo `firestore.rules` con **vuestros tres emails** y pulsa **Publicar**.
   Así, aunque alguien consiguiera la dirección de la app, solo esos tres emails pueden ver o apuntar citas.

## Paso 4. Publicar la app

Cuando tenga los datos del paso 1, dejo la app conectada y lista para subir. Quedará en una dirección del estilo `https://agenda-mueblesfran.web.app`.

## Paso 5. Instalarla en el móvil

- **Android (Chrome):** abre la dirección → menú ⋮ → **Instalar aplicación** (o "Añadir a pantalla de inicio").
- **iPhone (Safari):** abre la dirección → botón **Compartir** → **Añadir a pantalla de inicio**.
- **Ordenador:** abre la dirección en Chrome o Edge. Si quieres, pulsa el icono de instalar en la barra de direcciones.

La primera vez se entra con email y contraseña. Después se queda la sesión abierta.

---

## Cómo se usa

- **Vista Mes:** en el ordenador se ve cada cita completa ("10:00–12:00 Medidas · José Antonio · Ana Ruiz"). En el móvil se ve en corto ("10h JA Med") y al tocar un día se abre el detalle.
- **Colores:** cada persona tiene su color. Las **entregas** salen en bloque de color relleno para distinguirlas a la primera.
- **Fiestas:** al apuntar, elige *Fiesta mañana*, *Fiesta tarde* o *Fiesta día completo*. Solo se pide quién libra (Vanesa, José Antonio o Diego; se cambia en `config.js`, en `LIBRAN`), el día y, si quieres, una nota. Sale rayada en gris: "Fiesta tarde · Vanesa" en el ordenador y "Van F-T" en el móvil (F-M mañana, F-D día completo).
- **Filtrar por persona:** toca los nombres de arriba para ocultar o mostrar a alguien.
- **Vista Lista:** todas las citas del mes en orden, cómoda en el móvil.
- **+ Apuntar:** elige el tipo, quién va, el día, las horas, el cliente o pedido y las notas.
- Tocar una cita permite **editarla o borrarla**. Se guarda quién la apuntó y cuándo.

## Cambiar personas, colores o tipos

En el archivo `config.js` están las personas (con su color) y los tipos de cita. Por ejemplo, para añadir un nuevo montador, añade una línea como `{ nombre: "Rafa", color: "#795548" }`.
