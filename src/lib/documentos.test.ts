import { describe, expect, it } from "vitest";
import { aplicaDocumento, type TipoDocumentoAplicable } from "./documentos";

const baseTipo: TipoDocumentoAplicable = {
  id: "t1",
  codigo: "ine_pasaporte",
  nombre: "INE o pasaporte",
  descripcion: null,
  roles_aplicables: ["arrendador", "inquilino", "fiador"],
  tipos_persona_aplicables: ["fisica"],
  obligatorio: true,
  requiere_extranjero: false,
  activo: true,
  orden: 10,
};

describe("aplicaDocumento", () => {
  it("aplica a un inquilino persona física", () => {
    expect(
      aplicaDocumento(baseTipo, {
        rol: "inquilino",
        tipo_persona: "fisica",
        extranjero: false,
      }),
    ).toBe(true);
  });

  it("no aplica a persona moral si solo es para física", () => {
    expect(
      aplicaDocumento(baseTipo, {
        rol: "inquilino",
        tipo_persona: "moral",
        extranjero: false,
      }),
    ).toBe(false);
  });

  it("no aplica a un rol fuera de roles_aplicables", () => {
    expect(
      aplicaDocumento(
        { ...baseTipo, roles_aplicables: ["fiador"] },
        { rol: "arrendador", tipo_persona: "fisica", extranjero: false },
      ),
    ).toBe(false);
  });

  it("solo aplica la forma migratoria a extranjeros", () => {
    const formaMigratoria: TipoDocumentoAplicable = {
      ...baseTipo,
      codigo: "forma_migratoria",
      requiere_extranjero: true,
    };

    expect(
      aplicaDocumento(formaMigratoria, {
        rol: "inquilino",
        tipo_persona: "fisica",
        extranjero: false,
      }),
    ).toBe(false);

    expect(
      aplicaDocumento(formaMigratoria, {
        rol: "inquilino",
        tipo_persona: "fisica",
        extranjero: true,
      }),
    ).toBe(true);
  });

  it("no aplica si el catálogo está inactivo", () => {
    expect(
      aplicaDocumento(
        { ...baseTipo, activo: false },
        { rol: "arrendador", tipo_persona: "fisica", extranjero: false },
      ),
    ).toBe(false);
  });
});
