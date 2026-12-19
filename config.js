// ===== CONFIGURACIÓN DE LA AGENDA =====
// 1) Pega aquí los datos que te da Firebase (Configuración del proyecto > Tus apps > Web).
//    Mientras esté vacío, la app funciona en "modo demostración" (datos solo en ese navegador).
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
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
