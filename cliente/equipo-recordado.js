// Último equipo enviado, recordado en este navegador (issue #59). Es solo comodidad, como
// el aspecto preferido (D-32): el equipo que vale es el que se manda con "combate:equipo"
// y el servidor lo valida igual que siempre.

const CLAVE_EQUIPO = "aetheria.equipo";
const TAM_EQUIPO = 3;

const almacenPorDefecto = () => (typeof localStorage === "undefined" ? null : localStorage);

// Devuelve los ids guardados (como mucho tres, sin repetir) o [] si no hay nada válido.
export function leerEquipo(almacen = almacenPorDefecto()) {
  try {
    const datos = JSON.parse((almacen && almacen.getItem(CLAVE_EQUIPO)) || "[]");
    if (!Array.isArray(datos)) return [];
    return [...new Set(datos.filter((id) => typeof id === "string" && id))].slice(0, TAM_EQUIPO);
  } catch {
    return [];
  }
}

export function guardarEquipo(ids, almacen = almacenPorDefecto()) {
  try {
    if (almacen) almacen.setItem(CLAVE_EQUIPO, JSON.stringify(ids.slice(0, TAM_EQUIPO)));
  } catch {
    // sin almacenamiento: se olvida al recargar
  }
}

// Quita los ids que ya no están en el catálogo, conservando el orden (la primera sale a combatir).
export function equipoDisponible(ids, catalogo) {
  const existentes = new Set(catalogo.map((c) => c.id));
  return ids.filter((id) => existentes.has(id));
}
