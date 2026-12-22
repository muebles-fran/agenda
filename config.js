// ===== CONFIGURACIÓN DE LA AGENDA =====
// 1) Pega aquí los datos que te da Firebase (Configuración del proyecto > Tus apps > Web).
//    Mientras esté vacío, la app funciona en "modo demostración" (datos solo en ese navegador).
export const firebaseConfig = {
  apiKey: "AIzaSyCuTbXcKsaodxU617Q9rqbJGI1F3AmM_E4",
  authDomain: "agenda-mueblesfran.firebaseapp.com",
  projectId: "agenda-mueblesfran",
  storageBucket: "agenda-mueblesfran.firebasestorage.app",
  messagingSenderId: "488398021850",
  appId: "1:488398021850:web:66cb71ba3e4fa1729e31e3"
};

// 2) Personas que aparecen en la agenda. El color sirve para distinguirlas de un vistazo.
//    Montadores: Jorge, Mauro y Antonio; también se puede escribir cualquier otro nombre al apuntar.
//    "corto" es cómo sale en el móvil (si no se pone, salen las iniciales: José Antonio → JA).
export const PERSONAS = [
  { nombre: "Vanesa",       color: "#c2185b", corto: "Van" },
  { nombre: "José Antonio", color: "#1565c0", corto: "JA" },
  { nombre: "Diego",        color: "#2e7d32", corto: "Die" },
  { nombre: "Jorge",        color: "#e65100", corto: "Jor" },
  { nombre: "Mauro",        color: "#6a1b9a", corto: "Mau" },
  { nombre: "Antonio",      color: "#00838f", corto: "Ant" }
];

// 3) Tipos de cita.
export const TIPOS = ["Entrega", "Medidas", "Reparación", "Visita tienda", "Otro"];

// 4) Fiestas: días u horas que alguien libra. Salen rayadas en gris y sin horas ni cliente.
//    Se guardan como cualquier cita, con tipo = "Fiesta mañana", "Fiesta tarde" o "Fiesta día completo".
//    "corto" es cómo salen en el móvil: "Van F-T".
//    Ojo: no son trabajo. Cualquier recuento o paso a Excel (p. ej. entregas) debe saltárselas con esFiesta().
export const FIESTAS = [
  { tipo: "Fiesta mañana",       corto: "F-M" },
  { tipo: "Fiesta tarde",        corto: "F-T" },
  { tipo: "Fiesta día completo", corto: "F-D" }
];
// Quién puede coger fiestas: al elegir una fiesta, solo salen estas personas en "Quién".
export const LIBRAN = ["Vanesa", "José Antonio", "Diego"];
export const esFiesta = c => FIESTAS.some(f => f.tipo === (typeof c === "string" ? c : c?.tipo));
