import { firebaseConfig, PERSONAS, TIPOS, FIESTAS, LIBRAN, esFiesta } from "./config.js";

const FB = "https://www.gstatic.com/firebasejs/13.4.0/";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = s => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c); };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
const PALETA = ["#00695c", "#ad1457", "#4e342e", "#283593", "#558b2f", "#ef6c00", "#5e35b1"];
const ABR = { "Entrega": "Ent", "Medidas": "Med", "Reparación": "Rep", "Visita tienda": "Tda", "Otro": "Otr", ...Object.fromEntries(FIESTAS.map(f => [f.tipo, f.corto])) };
const TODOS = [...TIPOS, ...FIESTAS.map(f => f.tipo)];

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

let citas = [], mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let vista = store.get("ag-vista", "mes"), ocultas = new Set(store.get("ag-ocultas", []));
let editando = null, tipoSel = TIPOS[0], persSel = "", diaAbierto = null;
let api = null; // { escuchar(desde, hasta, cb), guardar(c), borrar(id), salir(), email }

/* ---------- utilidades ---------- */
function colorDe(nombre) {
  const p = PERSONAS.find(x => x.nombre.toLowerCase() === String(nombre).toLowerCase());
  if (p) return p.color;
  let h = 0; for (const ch of String(nombre)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return nombre ? PALETA[h % PALETA.length] : "#78909c";
}
const iniciales = n => String(n || "?").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const corto = n => PERSONAS.find(p => p.nombre.toLowerCase() === String(n).toLowerCase())?.corto || iniciales(n);
const horas = c => c.desde ? (c.hasta ? `${c.desde}–${c.hasta}` : c.desde) : "";
const hcorta = h => h ? h.replace(/:00$/, "h").replace(/^0/, "") : "";
// Las fiestas van primero en el día (así se ve de un vistazo quién libra)
const orden = (a, b) => a.fecha.localeCompare(b.fecha) || (esFiesta(b) - esFiesta(a)) || (a.desde || "").localeCompare(b.desde || "");
function rango() {
  const ini = new Date(mes); ini.setDate(1 - ((ini.getDay() + 6) % 7));
  const fin = new Date(mes.getFullYear(), mes.getMonth() + 1, 0); fin.setDate(fin.getDate() + 6 - ((fin.getDay() + 6) % 7));
  return [ini, fin];
}
const visibles = () => citas.filter(c => !ocultas.has(c.persona || ""));

function pill(c) {
  if (esFiesta(c)) // rayado gris: lo importante es quién libra, no su color
    return `<button class="pill fiesta" data-id="${esc(c.id)}">` +
      `<span class="l">${esc(c.tipo)} · ${esc(c.persona || "Sin asignar")}</span>` +
      (c.notas ? `<span class="d">${esc(c.notas)}</span>` : "") +
      `<span class="s">${esc(corto(c.persona))} <span class="nw">${esc(ABR[c.tipo])}</span></span></button>`;
  const col = colorDe(c.persona), ent = c.tipo === "Entrega";
  return `<button class="pill${ent ? " ent" : ""}" style="--c:${col}" data-id="${esc(c.id)}">` +
    `<span class="l">${horas(c) ? `<b>${esc(horas(c))}</b> ` : ""}${esc(c.tipo)} · ${esc(c.persona || "Sin asignar")}</span>` +
    (c.detalle ? `<span class="d">${esc(c.detalle)}</span>` : "") +
    `<span class="s">${esc(hcorta(c.desde))} ${esc(corto(c.persona))} ${esc(ABR[c.tipo] || "")}</span></button>`;
}

/* ---------- pintar ---------- */
function pintar() {
  $("mes").textContent = MESES[mes.getMonth()][0].toUpperCase() + MESES[mes.getMonth()].slice(1) + " " + mes.getFullYear();
  $("v-mes").setAttribute("aria-pressed", vista === "mes"); $("v-lista").setAttribute("aria-pressed", vista === "lista");
  $("grid").hidden = $("dow").hidden = vista !== "mes"; $("lista").hidden = vista !== "lista";

  const nombres = [...new Set([...PERSONAS.map(p => p.nombre), ...citas.map(c => c.persona).filter(Boolean)])];
  $("leg").innerHTML = nombres.map(n => `<button data-n="${esc(n)}" aria-pressed="${!ocultas.has(n)}" style="--c:${colorDe(n)}"><i></i>${esc(n)}</button>`).join("");

  const vis = visibles(), hoy = ymd(new Date());
  if (vista === "mes") {
    $("dow").innerHTML = DIAS.map(d => `<div>${d}</div>`).join("");
    const [ini, fin] = rango(); let h = "";
    for (const d = new Date(ini); d <= fin; d.setDate(d.getDate() + 1)) {
      const k = ymd(d), del = vis.filter(c => c.fecha === k).sort(orden), wd = (d.getDay() + 6) % 7;
      h += `<div class="cell${d.getMonth() !== mes.getMonth() ? " fuera" : ""}${k === hoy ? " hoy" : ""}${wd > 4 ? " finde" : ""}" data-d="${k}" role="button" tabindex="0" aria-label="${d.getDate()} de ${MESES[d.getMonth()]}, ${del.length} citas"><span class="num">${d.getDate()}</span>${del.map(pill).join("")}</div>`;
    }
    $("grid").innerHTML = h;
  } else {
    const k1 = ymd(mes), k2 = ymd(new Date(mes.getFullYear(), mes.getMonth() + 1, 0));
    const del = vis.filter(c => c.fecha >= k1 && c.fecha <= k2).sort(orden), dias = [...new Set(del.map(c => c.fecha))];
    $("lista").innerHTML = dias.length ? dias.map(k => { const d = parse(k);
      return `<div><h3>${k === hoy ? "Hoy, " : ""}${DIAS[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]}</h3>${del.filter(c => c.fecha === k).map(pill).join("")}</div>`; }).join("")
      : `<p class="empty">Nada apuntado este mes.</p>`;
  }
  if (diaAbierto) pintarDia();
}

function pintarDia() {
  const d = parse(diaAbierto), del = visibles().filter(c => c.fecha === diaAbierto).sort(orden);
  $("dtit").textContent = `${DIAS[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  $("dlist").innerHTML = del.length ? del.map(pill).join("") : `<p class="empty">Nada apuntado.</p>`;
}

/* ---------- formulario ---------- */
function chips() {
  const chip = t => `<button type="button" role="radio" aria-checked="${t === tipoSel}" data-t="${esc(t)}"${esFiesta(t) ? ' class="fi"' : ""}>${esc(t)}</button>`;
  $("tipos").innerHTML = TODOS.map(chip).join("");
  const f = esFiesta(tipoSel);
  // Fiesta: solo persona, día y notas
  $("l-desde").hidden = $("l-hasta").hidden = $("l-detalle").hidden = f;
  $("f").classList.toggle("es-fiesta", f);
  // Fiesta: solo quien puede librar, sin "otro nombre"
  if (f && persSel && !LIBRAN.includes(persSel)) { persSel = ""; $("persona").value = ""; }
  $("persona").hidden = f;
  $("pers").innerHTML = PERSONAS.filter(p => !f || LIBRAN.includes(p.nombre)).map(p => `<button type="button" role="radio" aria-checked="${p.nombre === persSel}" data-p="${esc(p.nombre)}" style="--c:${p.color}"><i></i>${esc(p.nombre)}</button>`).join("");
}
function abrir(c, fecha) {
  editando = c?.id || null;
  tipoSel = c?.tipo || TIPOS[0]; persSel = c?.persona || "";
  $("ftit").textContent = c ? "Editar" : "Apuntar";
  $("fecha").value = c?.fecha || fecha || ymd(new Date());
  $("desde").value = c?.desde || ""; $("hasta").value = c?.hasta || "";
  $("detalle").value = c?.detalle || ""; $("notas").value = c?.notas || "";
  $("persona").value = PERSONAS.some(p => p.nombre === persSel) ? "" : persSel;
  $("del").hidden = !c; $("ferr").textContent = "";
  $("fmeta").textContent = c?.por ? `Apuntado por ${c.por}${c.cuando ? " el " + new Date(c.cuando).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) : ""}` : "";
  delete $("del").dataset.c; $("del").textContent = "Borrar";
  chips();
  if ($("ddlg").open) $("ddlg").close();
  $("fdlg").showModal();
}

$("tipos").onclick = e => { const b = e.target.closest("[data-t]"); if (b) { tipoSel = b.dataset.t; chips(); } };
$("pers").onclick = e => { const b = e.target.closest("[data-p]"); if (b) { persSel = persSel === b.dataset.p ? "" : b.dataset.p; $("persona").value = ""; chips(); } };
$("persona").oninput = () => { persSel = $("persona").value.trim(); chips(); };
$("fclose").onclick = () => $("fdlg").close();
$("f").onsubmit = async e => {
  e.preventDefault();
  const fi = esFiesta(tipoSel);
  if (fi && !persSel) { $("ferr").textContent = "Elige quién libra."; return; }
  if (!fi && $("desde").value && $("hasta").value && $("hasta").value < $("desde").value) { $("ferr").textContent = "La hora «hasta» es anterior a «desde»."; return; }
  const c = {
    id: editando || "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    tipo: tipoSel, persona: persSel, fecha: $("fecha").value,
    desde: fi ? "" : $("desde").value, hasta: fi ? "" : $("hasta").value,
    detalle: fi ? "" : $("detalle").value.trim(), notas: $("notas").value.trim(), por: api.email, cuando: new Date().toISOString()
  };
  try { await api.guardar(c); $("fdlg").close(); const d = parse(c.fecha); if (d.getMonth() !== mes.getMonth() || d.getFullYear() !== mes.getFullYear()) irA(new Date(d.getFullYear(), d.getMonth(), 1)); }
  catch (err) { $("ferr").textContent = "No se ha podido guardar. " + (err?.code === "permission-denied" ? "Tu usuario no tiene permiso." : "Revisa la conexión."); }
};
$("del").onclick = async () => {
  if (!$("del").dataset.c) { $("del").dataset.c = 1; $("del").textContent = "¿Seguro?"; return; }
  try { await api.borrar(editando); $("fdlg").close(); } catch { $("ferr").textContent = "No se ha podido borrar."; }
};

/* ---------- navegación ---------- */
let parar = null;
function irA(m) {
  mes = m; parar?.();
  const [ini, fin] = rango();
  parar = api.escuchar(ymd(ini), ymd(fin), lista => { citas = lista; pintar(); });
  pintar();
}
$("prev").onclick = () => irA(new Date(mes.getFullYear(), mes.getMonth() - 1, 1));
$("next").onclick = () => irA(new Date(mes.getFullYear(), mes.getMonth() + 1, 1));
$("hoy").onclick = () => irA(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
$("v-mes").onclick = () => { vista = "mes"; store.set("ag-vista", vista); pintar(); };
$("v-lista").onclick = () => { vista = "lista"; store.set("ag-vista", vista); pintar(); };
$("leg").onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; const n = b.dataset.n; ocultas.has(n) ? ocultas.delete(n) : ocultas.add(n); store.set("ag-ocultas", [...ocultas]); pintar(); };
$("add").onclick = () => abrir(null, diaAbierto);
$("salir").onclick = () => api.salir();
document.addEventListener("click", e => {
  const p = e.target.closest(".pill");
  if (p) { e.stopPropagation(); abrir(citas.find(c => c.id === p.dataset.id)); return; }
  const cell = e.target.closest(".cell");
  if (cell) {
    if (matchMedia("(max-width:700px)").matches) { diaAbierto = cell.dataset.d; pintarDia(); $("ddlg").showModal(); }
    else abrir(null, cell.dataset.d);
  }
});
$("grid").onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("cell")) { e.preventDefault(); e.target.click(); } };
$("dclose").onclick = () => $("ddlg").close();
$("ddlg").onclose = () => { diaAbierto = null; };
$("dadd").onclick = () => abrir(null, diaAbierto);
// En móvil, tocar una cita dentro de la celda abre el día completo (las citas son pequeñas)
$("grid").addEventListener("click", e => {
  if (e.target.closest(".pill") && matchMedia("(max-width:700px)").matches) {
    e.stopImmediatePropagation(); const cell = e.target.closest(".cell"); diaAbierto = cell.dataset.d; pintarDia(); $("ddlg").showModal();
  }
}, true);

/* ---------- modo demostración (sin Firebase) ---------- */
function modoDemo() {
  let datos = store.get("ag-demo2", null);
  if (!datos) {
    const m = new Date(), k = n => ymd(new Date(m.getFullYear(), m.getMonth(), n));
    datos = [
      { id: "d1", tipo: "Medidas", persona: "José Antonio", fecha: k(3), desde: "10:00", hasta: "12:00", detalle: "Ana Ruiz · cocina" },
      { id: "d2", tipo: "Reparación", persona: "Vanesa", fecha: k(3), desde: "16:30", hasta: "17:30", detalle: "Pedro Gil · puerta armario" },
      { id: "d3", tipo: "Entrega", persona: "Jorge", fecha: k(5), desde: "09:00", detalle: "Pedido 2457 · sofá + mesa" },
      { id: "d4", tipo: "Visita tienda", persona: "Vanesa", fecha: k(8), desde: "11:00", hasta: "12:00", detalle: "Familia López · ver cocinas" },
      { id: "d5", tipo: "Entrega", persona: "Mauro", fecha: k(10), desde: "", detalle: "Pedido 2461 · baño completo" },
      { id: "d6", tipo: "Medidas", persona: "José Antonio", fecha: k(10), desde: "17:00", hasta: "18:00", detalle: "Luis Mora · baño" }
    ];
    store.set("ag-demo2", datos);
  }
  let cb = null;
  const emit = () => cb?.([...datos]);
  $("demo").hidden = false;
  return {
    email: "demo",
    escuchar(_a, _b, f) { cb = f; setTimeout(emit); return () => { cb = null; }; },
    async guardar(c) { const i = datos.findIndex(x => x.id === c.id); i < 0 ? datos.push(c) : (datos[i] = c); store.set("ag-demo2", datos); emit(); },
    async borrar(id) { datos = datos.filter(x => x.id !== id); store.set("ag-demo2", datos); emit(); },
    salir() { localStorage.removeItem("ag-demo2"); location.reload(); }
  };
}

/* ---------- Firebase ---------- */
// Sin cobertura, Firebase guarda el cambio en el móvil y lo envía más tarde, pero no "termina" hasta entonces.
// Por eso no se espera más de unos segundos. Si después el servidor lo rechaza, se avisa.
function sinBloquear(promesa, ms = navigator.onLine ? 4000 : 0) {
  let seguido = false;
  promesa.catch(() => { if (seguido) alert("Un cambio que hiciste en la agenda no se ha podido guardar. Vuelve a intentarlo."); });
  return Promise.race([promesa, new Promise(ok => setTimeout(() => { seguido = true; ok(); }, ms))]);
}

async function modoFirebase() {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")
  ]);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  await A.setPersistence(auth, A.browserLocalPersistence);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const col = F.collection(db, "citas");

  $("lf").onsubmit = async e => {
    e.preventDefault(); $("lerr").textContent = "";
    try { await A.signInWithEmailAndPassword(auth, $("lemail").value.trim(), $("lpass").value); }
    catch (err) { $("lerr").textContent = /invalid|wrong|not-found|credential/.test(err.code) ? "Email o contraseña incorrectos." : err.code === "auth/too-many-requests" ? "Demasiados intentos. Espera un rato." : "No se ha podido entrar. Revisa la conexión."; }
  };

  A.onAuthStateChanged(auth, u => {
    if (!u) { parar?.(); parar = null; citas = []; $("app").hidden = true; $("login").hidden = false; return; }
    $("login").hidden = true; $("app").hidden = false; $("lpass").value = "";
    api = {
      email: u.email,
      escuchar(a, b, f) {
        const q = F.query(col, F.where("fecha", ">=", a), F.where("fecha", "<=", b));
        return F.onSnapshot(q, s => f(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
      },
      guardar: c => { const { id, ...resto } = c; return sinBloquear(F.setDoc(F.doc(col, id), resto)); },
      borrar: id => sinBloquear(F.deleteDoc(F.doc(col, id))),
      salir: () => A.signOut(auth)
    };
    irA(mes);
  });
}

/* ---------- arranque ---------- */
if (firebaseConfig.apiKey) {
  modoFirebase().catch(() => { $("login").hidden = false; $("lerr").textContent = "No se ha podido conectar. Comprueba la conexión a internet."; });
} else {
  api = modoDemo(); $("app").hidden = false; irA(mes);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
