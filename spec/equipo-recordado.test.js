// Pruebas del último equipo recordado en el navegador (issue #59).
// El módulo es código del navegador (módulo ES de cliente/); se carga en Node con un
// almacén falso en lugar de localStorage.

const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { CATALOGO } = require("../servidor/juego/criaturas.js");

function almacenFalso(inicial = {}) {
  const datos = { ...inicial };
  return {
    datos,
    getItem: (k) => (k in datos ? datos[k] : null),
    setItem: (k, v) => {
      datos[k] = String(v);
    },
  };
}

let equipo;
before(async () => {
  equipo = await import(pathToFileURL(path.join(__dirname, "..", "cliente", "equipo-recordado.js")).href);
});

const [a, b, c, d] = CATALOGO.map((x) => x.id);

test("#59: el equipo guardado se recupera en el mismo orden", () => {
  const almacen = almacenFalso();
  equipo.guardarEquipo([c, a, b], almacen);
  assert.deepEqual(equipo.leerEquipo(almacen), [c, a, b]);
});

test("#59: sin equipo guardado o con datos rotos, la selección empieza vacía", () => {
  assert.deepEqual(equipo.leerEquipo(almacenFalso()), []);
  assert.deepEqual(equipo.leerEquipo(almacenFalso({ "aetheria.equipo": "{no es json" })), []);
  assert.deepEqual(equipo.leerEquipo(almacenFalso({ "aetheria.equipo": '{"a":1}' })), []);
  assert.deepEqual(equipo.leerEquipo(null), []);
});

test("#59: se ignoran repetidos, valores que no son ids y lo que pase de tres", () => {
  const almacen = almacenFalso({ "aetheria.equipo": JSON.stringify([a, a, 7, "", b, c, d]) });
  assert.deepEqual(equipo.leerEquipo(almacen), [a, b, c]);
});

test("#59: se descartan las criaturas que ya no están en el catálogo", () => {
  assert.deepEqual(equipo.equipoDisponible([a, "retirada", b], CATALOGO), [a, b]);
});

test("#59: si el navegador no deja guardar, no falla", () => {
  const almacen = { getItem: () => null, setItem: () => { throw new Error("cuota"); } };
  assert.doesNotThrow(() => equipo.guardarEquipo([a, b, c], almacen));
});
