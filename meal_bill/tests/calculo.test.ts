import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularResumen } from "../lib/calculo.ts";
import {
  formatearImporte,
  formatearPrecio,
  importeEditable,
  parsearImporte,
  parsearPersonas,
} from "../lib/numeros.ts";
import {
  borrarEstado,
  cargarEstado,
  CLAVE,
  guardarEstado,
} from "../lib/persistencia.ts";
import { eliminarRegistro, guardarRegistro } from "../lib/registros.ts";
import {
  ESTADO_INICIAL,
  type DatosFormulario,
  type Registro,
} from "../lib/tipos.ts";

const LIMITES = { facturaOriginal: 50000, comensalesOriginales: 18 };
const DAVID: DatosFormulario = {
  nombre: "David",
  personas: "1",
  comentario: "Media pizza y 3 bebidas.",
  total: "35",
};
const PAREJA: DatosFormulario = {
  nombre: "Antúnez y Rocío",
  personas: "2",
  comentario: "",
  total: "50",
};

function guardar(
  registros: Registro[],
  datos: DatosFormulario,
  id?: number,
  limites = LIMITES,
): Registro[] {
  const resultado = guardarRegistro(registros, datos, limites, id);
  assert.ok(resultado.ok, JSON.stringify(resultado));
  return resultado.registros;
}

function errores(
  registros: Registro[],
  datos: DatosFormulario,
  id?: number,
  limites = LIMITES,
) {
  const resultado = guardarRegistro(registros, datos, limites, id);
  assert.ok(!resultado.ok, "debería rechazarse");
  return resultado.errores;
}

const resumir = (registros: Registro[]) =>
  calcularResumen(50000, 18, registros);

function precio(registros: Registro[]) {
  const { precioPorPersona } = resumir(registros);
  assert.ok(precioPorPersona !== null);
  return formatearPrecio(precioPorPersona);
}

function almacenFalso() {
  const datos = new Map<string, string>();
  return {
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => void datos.set(clave, valor),
    removeItem: (clave: string) => void datos.delete(clave),
  };
}

test("1. reparto inicial de 500 € entre 18", () => {
  assert.equal(precio([]), "27,8\u00a0€");
});

test("2. añadir una persona con 35 €", () => {
  const r = resumir(guardar([], DAVID));
  assert.equal(r.facturaRestante, 46500);
  assert.equal(r.comensalesRestantes, 17);
});

test("3. añadir dos personas con 50 €: el total es del grupo", () => {
  const r = resumir(guardar([], PAREJA));
  assert.equal(r.facturaRestante, 45000);
  assert.equal(r.comensalesRestantes, 16);
});

test("4. ambos registros dejan 415 € entre 15", () => {
  const registros = guardar(guardar([], DAVID), PAREJA);
  const r = resumir(registros);
  assert.equal(r.facturaRestante, 41500);
  assert.equal(r.comensalesRestantes, 15);
  assert.equal(precio(registros), "27,7\u00a0€");
});

test("5. editar sustituye el registro y recalcula", () => {
  const antes = guardar(guardar([], DAVID), PAREJA);
  const despues = guardar(
    antes,
    { ...DAVID, personas: "3", total: "60,50" },
    antes[0].id,
  );
  assert.equal(despues.length, 2);
  assert.equal(despues[0].id, antes[0].id);
  assert.equal(resumir(despues).facturaRestante, 38950);
  assert.equal(resumir(despues).comensalesRestantes, 13);
});

test("5b. al editar no se cuentan los valores anteriores en los límites", () => {
  const todo = guardar([], { ...DAVID, personas: "18", total: "500" });
  guardar(todo, { ...DAVID, personas: "18", total: "500" }, todo[0].id);
  const e = errores(
    todo,
    { ...DAVID, personas: "19", total: "500,01" },
    todo[0].id,
  );
  assert.ok(e.personas && e.total);
});

test("6. eliminar recupera personas e importe", () => {
  const registros = guardar(guardar([], DAVID), PAREJA);
  const r = resumir(eliminarRegistro(registros, registros[0].id));
  assert.equal(r.facturaRestante, 45000);
  assert.equal(r.comensalesRestantes, 16);
});

test("7. las personas acumuladas no superan los comensales", () => {
  const registros = guardar([], { ...DAVID, personas: "17" });
  assert.deepEqual(errores(registros, PAREJA), {
    personas: "Solo queda 1 comensal por asignar.",
  });
});

test("8. los importes acumulados no superan la factura", () => {
  const registros = guardar([], { ...DAVID, total: "460" });
  assert.deepEqual(errores(registros, PAREJA), {
    total: "Supera lo que queda de la factura: 40,00\u00a0€.",
  });
});

test("9. el comentario puede estar vacío", () => {
  assert.equal(guardar([], PAREJA)[0].comentario, "");
});

test("10. el nombre es obligatorio", () => {
  for (const nombre of ["", "   "]) {
    assert.deepEqual(errores([], { ...DAVID, nombre }), {
      nombre: "Escribe un nombre.",
    });
  }
});

test("10b. personas e importe deben ser válidos", () => {
  for (const personas of ["", "0", "-1", "1,5", "dos"]) {
    assert.ok(errores([], { ...DAVID, personas }).personas, personas);
  }
  for (const total of ["", "-5", "abc", "1,234"]) {
    assert.ok(errores([], { ...DAVID, total }).total, total);
  }
  assert.equal(guardar([], { ...DAVID, total: "0" })[0].totalCentimos, 0);
});

test("11. cero comensales restantes: sin precio, con o sin dinero pendiente", () => {
  const cerrado = resumir(
    guardar([], { ...DAVID, personas: "18", total: "500" }),
  );
  assert.equal(cerrado.comensalesRestantes, 0);
  assert.equal(cerrado.facturaRestante, 0);
  assert.equal(cerrado.precioPorPersona, null);

  const pendiente = resumir(
    guardar([], { ...DAVID, personas: "18", total: "480" }),
  );
  assert.equal(pendiente.facturaRestante, 2000);
  assert.equal(pendiente.precioPorPersona, null);
});

test("11b. reducir la factura o los comensales no produce precios imposibles", () => {
  const registros = guardar([], PAREJA);
  assert.equal(calcularResumen(4000, 18, registros).precioPorPersona, null);
  assert.equal(calcularResumen(50000, 1, registros).precioPorPersona, null);
});

test("12. el precio se muestra con un decimal y formato español", () => {
  assert.equal(formatearPrecio(1200), "12,0\u00a0€");
  assert.equal(formatearPrecio(3150), "31,5\u00a0€");
  assert.equal(formatearPrecio(3145), "31,5\u00a0€");
  assert.equal(formatearPrecio(3144.99), "31,4\u00a0€");
  assert.equal(formatearPrecio(3), "0,0\u00a0€");
  assert.equal(formatearPrecio(123456), "1.234,6\u00a0€");
  assert.equal(formatearImporte(5), "0,05\u00a0€");
  assert.equal(formatearImporte(-1050), "-10,50\u00a0€");
});

test("13. el redondeo visual no altera los cálculos", () => {
  const r = calcularResumen(10000, 3, []);
  assert.equal(formatearPrecio(r.precioPorPersona!), "33,3\u00a0€");
  assert.equal(r.precioPorPersona, 10000 / 3);
  assert.equal(r.facturaRestante, 10000);

  // 0,10 € tres veces: en decimales de JavaScript no daría 0,30 exactos.
  let registros: Registro[] = [];
  for (let i = 0; i < 3; i++) {
    registros = guardar(registros, { ...DAVID, total: "0,10" });
  }
  assert.equal(resumir(registros).totalPersonalizado, 30);
});

test("14. los datos persisten al recargar", () => {
  const almacen = almacenFalso();
  const estado = {
    facturaTexto: "500",
    comensalesTexto: "18",
    registros: guardar(guardar([], DAVID), PAREJA),
  };
  guardarEstado(almacen, estado);
  assert.deepEqual(cargarEstado(almacen), estado);
});

test("14b. los datos guardados dañados se ignoran", () => {
  const almacen = almacenFalso();
  for (const dañado of ["{", "[]", '{"registros":[{}]}', "7"]) {
    almacen.setItem(CLAVE, dañado);
    assert.deepEqual(cargarEstado(almacen), ESTADO_INICIAL);
  }
});

test("15. reiniciar elimina los datos", () => {
  const almacen = almacenFalso();
  guardarEstado(almacen, { ...ESTADO_INICIAL, facturaTexto: "500" });
  borrarEstado(almacen);
  assert.equal(almacen.getItem(CLAVE), null);
  assert.deepEqual(cargarEstado(almacen), ESTADO_INICIAL);
});

test("importes escritos a mano se convierten en céntimos exactos", () => {
  const casos: [string, number | null][] = [
    ["500", 50000],
    ["1,5", 150],
    ["35.50", 3550],
    ["1.234,56", 123456],
    ["1.234", 123400],
    ["35,", 3500],
    [",50", 50],
    ["19,99 €", 1999],
    ["0.500", null],
    ["1,2,3", null],
    ["-3", null],
    ["", null],
  ];
  for (const [texto, esperado] of casos) {
    assert.equal(parsearImporte(texto), esperado, texto);
  }
  assert.equal(parsearPersonas(" 18 "), 18);
  assert.equal(importeEditable(3505), "35,05");
  assert.equal(importeEditable(3500), "35");
});
