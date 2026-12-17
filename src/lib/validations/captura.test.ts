import { describe, expect, it } from "vitest";
import { validarCaptura, type CapturaPayloadInput } from "./captura";

const base: CapturaPayloadInput = {
  nombre: "Ana Pérez",
  celular: "5512345678",
  correo: "ana@example.com",
  datos: {},
};

const referencias = [
  { nombre: "Ref 1", telefono: "5500000001", relacion: "Familiar" },
  { nombre: "Ref 2", telefono: "5500000002", relacion: "Laboral" },
  { nombre: "Ref 3", telefono: "5500000003", relacion: "Personal" },
];

describe("validarCaptura", () => {
  it("acepta un arrendador con inmueble y rellena defaults", () => {
    const result = validarCaptura("arrendador", "fisica", {
      ...base,
      datos: { rfc: "PEGA800101ABC", estado_civil: "casado" },
      inmueble: { tipo_inmueble: "habitacional", monto_renta: 10000 },
    });

    expect(result.ok).toBe(true);
    if (result.ok && result.parsed.tipo === "arrendador") {
      expect(result.parsed.data.inmueble.monto_renta).toBe(10000);
      expect(result.parsed.data.datos.rfc).toBe("PEGA800101ABC");
      expect(result.parsed.data.datos.mascotas).toBe("");
    }
  });

  it("rechaza el arrendador sin inmueble", () => {
    const result = validarCaptura("arrendador", "fisica", {
      ...base,
      datos: {},
    });
    expect(result.ok).toBe(false);
  });

  it("rechaza correo inválido", () => {
    const result = validarCaptura("inquilino", "fisica", {
      ...base,
      correo: "ana@",
      datos: { referencias },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("correo");
    }
  });

  it("acepta una persona física con 3 referencias", () => {
    const result = validarCaptura("inquilino", "fisica", {
      ...base,
      datos: {
        rfc: "PEGA800101ABC",
        tipo_ocupacion: "rentada",
        ocupacion: "empleado",
        referencias,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok && result.parsed.tipo === "fisica") {
      expect(result.parsed.data.datos.referencias).toHaveLength(3);
      expect(result.parsed.data.datos.ocupacion).toBe("empleado");
    }
  });

  it("rechaza persona física sin 3 referencias", () => {
    const result = validarCaptura("fiador", "fisica", {
      ...base,
      datos: { referencias: referencias.slice(0, 2) },
    });
    expect(result.ok).toBe(false);
  });

  it("acepta una persona moral", () => {
    const result = validarCaptura("inquilino", "moral", {
      ...base,
      nombre: "Empresa SA de CV",
      datos: {
        rfc: "EMP800101ABC",
        representante_legal: "Luis Gómez",
        utilidad_inmueble: "Oficina",
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok && result.parsed.tipo === "moral") {
      expect(result.parsed.data.datos.representante_legal).toBe("Luis Gómez");
    }
  });

  it("rechaza monto de renta negativo", () => {
    const result = validarCaptura("arrendador", "fisica", {
      ...base,
      datos: {},
      inmueble: { tipo_inmueble: "comercial", monto_renta: -10 },
    });
    expect(result.ok).toBe(false);
  });

  it("rechaza fechas de fin anteriores al inicio", () => {
    const result = validarCaptura("inquilino", "fisica", {
      ...base,
      datos: {
        referencias,
        tiempo_viviendo_inicio: "2025-05-01",
        tiempo_viviendo_fin: "2024-05-01",
      },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("anterior");
    }
  });

  it("acepta periodos válidos y CLABE numérica", () => {
    const result = validarCaptura("inquilino", "fisica", {
      ...base,
      datos: {
        referencias,
        tiempo_viviendo_inicio: "2024-01-15",
        tiempo_viviendo_fin: "2026-04-15",
        antiguedad_inicio: "2020-01-01",
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.parsed.tipo === "fisica") {
      expect(result.parsed.data.datos.tiempo_viviendo_fin).toBe(
        "2026-04-15",
      );
      expect(result.parsed.data.datos.antiguedad_inicio).toBe("2020-01-01");
    }
  });

  it("rechaza CLABE con caracteres no numéricos", () => {
    const result = validarCaptura("arrendador", "fisica", {
      ...base,
      datos: { cuenta_clabe: "0123-4567" },
      inmueble: { tipo_inmueble: "habitacional", monto_renta: 10000 },
    });
    expect(result.ok).toBe(false);
  });

  it("rechaza celular vacío en los tres actores", () => {
    const arrendador = validarCaptura("arrendador", "fisica", {
      ...base,
      celular: " ",
      datos: {},
      inmueble: { tipo_inmueble: "habitacional", monto_renta: 10000 },
    });
    const inquilino = validarCaptura("inquilino", "fisica", {
      ...base,
      celular: "",
      datos: { referencias },
    });
    const fiador = validarCaptura("fiador", "moral", {
      ...base,
      celular: "",
      nombre: "Empresa SA",
      datos: {},
    });

    expect(arrendador.ok).toBe(false);
    expect(inquilino.ok).toBe(false);
    expect(fiador.ok).toBe(false);
    if (!arrendador.ok) {
      expect(arrendador.error).toBe("El celular es obligatorio.");
    }
  });

  it("omite ingresos y jefe inmediato del arrendador", () => {
    const result = validarCaptura("arrendador", "fisica", {
      ...base,
      datos: {
        ingresos_mensuales: "50000",
        otros_ingresos: "10000",
        jefe_inmediato_nombre: "Jefe",
        mascotas: "No",
      },
      inmueble: { tipo_inmueble: "habitacional", monto_renta: 10000 },
    });

    expect(result.ok).toBe(true);
    if (result.ok && result.parsed.tipo === "arrendador") {
      expect(result.parsed.data.datos.mascotas).toBe("No");
      expect("ingresos_mensuales" in result.parsed.data.datos).toBe(false);
      expect("jefe_inmediato_nombre" in result.parsed.data.datos).toBe(false);
    }
  });

  it("exige tipo de garantía al fiador persona física", () => {
    const sinGarantia = validarCaptura("fiador", "fisica", {
      ...base,
      datos: { referencias },
    });
    expect(sinGarantia.ok).toBe(false);
    if (!sinGarantia.ok) {
      expect(sinGarantia.error).toContain("garantía");
    }

    const propiedadSinDireccion = validarCaptura("fiador", "fisica", {
      ...base,
      datos: { referencias, garantia_tipo: "propiedad" },
    });
    expect(propiedadSinDireccion.ok).toBe(false);
    if (!propiedadSinDireccion.ok) {
      expect(propiedadSinDireccion.error).toContain("dirección");

      const conDireccion = validarCaptura("fiador", "fisica", {
        ...base,
        datos: {
          referencias,
          garantia_tipo: "propiedad",
          propiedad_garantia_direccion: "Calle Reforma 123",
        },
      });
      expect(conDireccion.ok).toBe(true);
    }

    const conIngresos = validarCaptura("fiador", "fisica", {
      ...base,
      datos: { referencias, garantia_tipo: "ingresos" },
    });
    expect(conIngresos.ok).toBe(true);
  });
});
