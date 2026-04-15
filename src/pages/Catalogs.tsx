import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Building2, Plus, X } from "lucide-react";
import { createDepartment, getCatalogs } from "../services/catalog.service";

interface PositionCatalog {
  id: number;
  name: string;
  departmentId: number;
}

interface DepartmentCatalog {
  id: number;
  name: string;
  positions: PositionCatalog[];
}

const Catalogs = () => {
  const [catalogs, setCatalogs] = useState<DepartmentCatalog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [departmentName, setDepartmentName] = useState<string>("");
  const [positions, setPositions] = useState<string[]>([""]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string>("");

  const loadCatalogs = async (): Promise<void> => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await getCatalogs();
      setCatalogs(data);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("No se pudieron cargar las áreas.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalogs();
  }, []);

  const openModal = (): void => {
    setDepartmentName("");
    setPositions([""]);
    setSaveError("");
    setIsModalOpen(true);
  };

  const closeModal = (): void => {
    if (isSaving) return;
    setIsModalOpen(false);
    setDepartmentName("");
    setPositions([""]);
    setSaveError("");
  };

  const handlePositionChange = (index: number, value: string): void => {
    setPositions((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const addPositionField = (): void => {
    setPositions((prev) => [...prev, ""]);
  };

  const removePositionField = (index: number): void => {
    setPositions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSaveError("");

    const normalizedDepartment = departmentName.trim();
    const normalizedPositions = positions.map((item) => item.trim()).filter((item) => item.length > 0);

    if (normalizedDepartment.length === 0) {
      setSaveError("Debes ingresar el nombre del departamento.");
      return;
    }

    if (normalizedPositions.length === 0) {
      setSaveError("Debes agregar al menos un cargo.");
      return;
    }

    setIsSaving(true);

    try {
      await createDepartment({
        name: normalizedDepartment,
        positions: normalizedPositions
      });
      closeModal();
      await loadCatalogs();
    } catch (error: unknown) {
      if (error instanceof Error) {
        setSaveError(error.message);
      } else {
        setSaveError("No se pudo crear el departamento.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Áreas</h1>
          <p className="mt-2 text-sm text-slate-600">
            Administra departamentos y sus cargos para mantener un catálogo consistente.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus size={18} />
          Nuevo Departamento
        </button>
      </header>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">
          Cargando áreas...
        </div>
      ) : null}

      {!isLoading && errorMessage.length > 0 ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{errorMessage}</div>
      ) : null}

      {!isLoading && errorMessage.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {catalogs.map((department) => (
            <article
              key={department.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-indigo-600" />
                <h2 className="text-lg font-semibold text-slate-900">{department.name}</h2>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {department.positions.length > 0 ? (
                  department.positions.map((position) => (
                    <span
                      key={position.id}
                      className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {position.name}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Sin cargos registrados.</span>
                )}
              </div>
            </article>
          ))}

          {catalogs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 lg:col-span-2">
              No hay departamentos registrados.
            </div>
          ) : null}
        </div>
      ) : null}

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Nuevo Departamento</h3>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                aria-label="Cerrar modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="p-6 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700" htmlFor="departmentName">
                  Nombre del Departamento
                </label>
                <input
                  id="departmentName"
                  type="text"
                  value={departmentName}
                  onChange={(event) => setDepartmentName(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  placeholder="Ejemplo: Operaciones"
                  disabled={isSaving}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">Cargos</p>

                {positions.map((position, index) => (
                  <div key={`position-${index}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={position}
                      onChange={(event) => handlePositionChange(index, event.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      placeholder={`Cargo ${index + 1}`}
                      disabled={isSaving}
                    />
                    <button
                      type="button"
                      onClick={() => removePositionField(index)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition disabled:opacity-50"
                      disabled={isSaving || positions.length === 1}
                      aria-label={`Eliminar cargo ${index + 1}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addPositionField}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                  disabled={isSaving}
                >
                  <Plus size={16} />
                  Agregar cargo
                </button>
              </div>

              {saveError.length > 0 ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  {saveError}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                  disabled={isSaving}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isSaving}
                >
                  {isSaving ? "Guardando..." : "Guardar departamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default Catalogs;