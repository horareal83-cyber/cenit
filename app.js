const DIMS = ["Todas", "Biofísica", "Ocupación", "Socioeconómica", "Institucional", "Histórico-cultural"];
let capas = [], dim = "Todas", texto = "";
const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

fetch("datos.json")
  .then(r => r.json())
  .then(d => { capas = d.capas; iniciar(); })
  .catch(() => {
    $("#capas").innerHTML = '<p class="vacio">No se pudo cargar datos.json. Publique el sitio en GitHub Pages o Vercel; abrir index.html con doble clic no lo permite.</p>';
  });

function iniciar() {
  $("#dims").innerHTML = DIMS.map(d => `<button class="chip" data-d="${d}" aria-pressed="${d === dim}">${d}</button>`).join("");
  $("#dims").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    dim = b.dataset.d;
    document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.d === dim));
    pintar();
  });
  $("#buscar").addEventListener("input", e => { texto = e.target.value.toLowerCase(); pintar(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-id]");
    if (b) abrirFicha(b.dataset.id);
    if (e.target.closest(".cerrar")) $("#ficha").close();
  });
  pintar();
}

function tarjeta(c) {
  const ok = c.estado === "Verificada";
  return `<article class="card">
    <span class="id">${esc(c.id)}</span>
    <h3>${esc(c.nombre)}</h3>
    <p class="ent">${esc(c.entidad)}</p>
    <span class="dim">${esc(c.dimension)}</span>
    <span class="badge ${ok ? "ok" : ""}">${esc(c.estado)}</span>
    <button data-id="${esc(c.id)}">Ver ficha técnica completa</button>
  </article>`;
}

function pintar() {
  const lista = capas.filter(c =>
    (dim === "Todas" || c.dimension === dim) &&
    (c.nombre + " " + c.entidad + " " + c.descripcion).toLowerCase().includes(texto));
  const datos = lista.filter(c => c.tipo !== "politica");
  const pol = lista.filter(c => c.tipo === "politica");
  $("#capas").innerHTML = datos.map(tarjeta).join("") || '<p class="vacio">Sin resultados. Pruebe otra dimensión o palabra.</p>';
  $("#politicas").innerHTML = pol.map(tarjeta).join("") || '<p class="vacio">Sin resultados en esta categoría.</p>';
  $("#n1").textContent = `(${datos.length})`;
  $("#n2").textContent = `(${pol.length})`;
}

function abrirFicha(id) {
  const c = capas.find(x => x.id === id); if (!c) return;
  const filas = [
    ["Entidad productora", c.entidad], ["Dimensión", c.dimension],
    ["Fecha de los datos", c.fecha], ["Escala", c.escala], ["Licencia", c.licencia],
    ["Formato", c.formato], ["Cobertura", c.cobertura], ["Estado de verificación", c.estado],
    ["Observaciones", c.observaciones || "Sin observaciones"]
  ];
  const enlace = c.fuente ? `<a href="${esc(c.fuente)}" target="_blank" rel="noopener">Abrir fuente original</a>` : "Pendiente de registrar";
  $("#ficha").innerHTML = `
    <div class="f-head"><button class="cerrar" aria-label="Cerrar">×</button>
      <h3>${esc(c.id)} · ${esc(c.nombre)}</h3><p>Ficha de procedencia</p></div>
    <div class="f-body"><p>${esc(c.descripcion)}</p>
      <dl>${filas.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}<dt>Enlace a la fuente</dt><dd>${enlace}</dd></dl>
    </div>`;
  $("#ficha").showModal();
}
