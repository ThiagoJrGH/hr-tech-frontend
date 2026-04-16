import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Edit, Plus, Search, Trash2, X } from "lucide-react";
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  updateEmployee
} from "../services/employee.service";
import { authService } from "../services/auth.service";
import type { CreateEmployeeInput, Employee } from "../types/employee";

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

interface EmployeeFormState {
  first_name: string;
  last_name: string;
  department: string;
  position: string;
  base_salary: string;
  hire_date: string;
  performance_rating: string;
}

const DEPARTMENT_DEFAULT_VALUE = "";
const POSITION_DEFAULT_VALUE = "";

const initialFormState: EmployeeFormState = {
  first_name: "",
  last_name: "",
  department: DEPARTMENT_DEFAULT_VALUE,
  position: POSITION_DEFAULT_VALUE,
  base_salary: "",
  hire_date: "",
  performance_rating: ""
};

const formatCurrency = (value: number): string => {
  return value.toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  });
};

const getRatingBadgeClass = (rating: number): string => {
  if (rating >= 4) {
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  }

  if (rating === 3) {
    return "bg-amber-100 text-amber-700 border border-amber-200";
  }

  return "bg-red-100 text-red-700 border border-red-200";
};

const Dashboard = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [catalogs, setCatalogs] = useState<DepartmentCatalog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [searchTerm, setSearchTerm] = useState<string>("");

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<EmployeeFormState>(initialFormState);

  const fetchEmployees = async (): Promise<void> => {
    const data = await getEmployees();
    setEmployees(data);
  };

  const fetchCatalogs = async (): Promise<void> => {
    const token = authService.getToken();

    if (!token) {
      throw new Error("No existe sesión activa. Inicia sesión nuevamente.");
    }

    const response = await fetch("http://localhost:3000/api/catalogs", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    });

    const payload: unknown = await response.json();

    if (!response.ok) {
      const message =
        typeof payload === "object" &&
        payload !== null &&
        typeof (payload as Record<string, unknown>).message === "string"
          ? ((payload as Record<string, unknown>).message as string)
          : "No se pudo obtener el catálogo.";
      throw new Error(message);
    }

    if (typeof payload !== "object" || payload === null) {
      setCatalogs([]);
      return;
    }

    const data = (payload as { data?: DepartmentCatalog[] }).data;
    setCatalogs(Array.isArray(data) ? data : []);
  };

  const loadInitialData = async (): Promise<void> => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      await Promise.all([fetchEmployees(), fetchCatalogs()]);
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("sesión")) {
          navigate("/login", { replace: true });
          return;
        }
        setErrorMessage(error.message);
      } else {
        setErrorMessage("No se pudieron cargar los datos iniciales.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadInitialData();
  }, []);

  const orderedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => a.id - b.id);
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();

    if (normalized.length === 0) {
      return orderedEmployees;
    }

    return orderedEmployees.filter((employee) => {
      const fullName = `${employee.first_name} ${employee.last_name}`.toLowerCase();
      const department = employee.department.toLowerCase();
      const position = employee.position.toLowerCase();

      return (
        fullName.includes(normalized) ||
        department.includes(normalized) ||
        position.includes(normalized)
      );
    });
  }, [orderedEmployees, searchTerm]);

  const availablePositions = useMemo(() => {
    return catalogs.find((department) => department.name === formData.department)?.positions || [];
  }, [catalogs, formData.department]);

  const resetFormState = (): void => {
    setFormData(initialFormState);
    setSubmitError("");
    setEditingId(null);
  };

  const openCreateModal = (): void => {
    resetFormState();
    setIsModalOpen(true);
  };

  const closeModal = (): void => {
    if (isSubmitting) {
      return;
    }
    setIsModalOpen(false);
    resetFormState();
  };

  const handleInputChange =
    (field: keyof EmployeeFormState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
      const value = event.target.value;

      if (field === "department") {
        setFormData((prev) => ({
          ...prev,
          department: value,
          position: POSITION_DEFAULT_VALUE
        }));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        [field]: value
      }));
    };

  const handleDeleteEmployee = async (employeeId: number): Promise<void> => {
    const confirmed = window.confirm("¿Estás seguro de eliminar este empleado?");

    if (!confirmed) {
      return;
    }

    try {
      await deleteEmployee(employeeId);
      await fetchEmployees();
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("sesión")) {
          navigate("/login", { replace: true });
          return;
        }
        alert(error.message);
      } else {
        alert("No se pudo eliminar el empleado.");
      }
    }
  };

  const handleEditEmployee = (employee: Employee): void => {
    setFormData({
      first_name: employee.first_name,
      last_name: employee.last_name,
      department: employee.department,
      position: employee.position,
      base_salary: String(employee.base_salary),
      hire_date: employee.hire_date,
      performance_rating: String(employee.performance_rating)
    });

    setEditingId(employee.id);
    setSubmitError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitError("");

    const parsedSalary = Number(formData.base_salary);
    const parsedRating = Number(formData.performance_rating);

    if (
      formData.first_name.trim().length === 0 ||
      formData.last_name.trim().length === 0 ||
      formData.base_salary.trim().length === 0 ||
      formData.hire_date.trim().length === 0 ||
      formData.performance_rating.trim().length === 0
    ) {
      setSubmitError("Todos los campos son obligatorios.");
      return;
    }

    if (formData.department === DEPARTMENT_DEFAULT_VALUE) {
      setSubmitError("Debes seleccionar un departamento válido.");
      return;
    }

    if (formData.position === POSITION_DEFAULT_VALUE) {
      setSubmitError("Debes seleccionar un cargo válido.");
      return;
    }

    if (Number.isNaN(parsedSalary) || parsedSalary <= 0) {
      setSubmitError("El salario base debe ser un número mayor a 0.");
      return;
    }

    if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      setSubmitError("La calificación debe estar entre 1 y 5.");
      return;
    }

    const inputData: CreateEmployeeInput = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      department: formData.department,
      position: formData.position,
      base_salary: parsedSalary,
      hire_date: formData.hire_date,
      performance_rating: parsedRating
    };

    setIsSubmitting(true);

    try {
      if (editingId === null) {
        await createEmployee(inputData);
      } else {
        await updateEmployee(editingId, inputData);
      }

      setIsModalOpen(false);
      resetFormState();
      await fetchEmployees();
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("sesión")) {
          navigate("/login", { replace: true });
          return;
        }
        setSubmitError(error.message);
      } else {
        setSubmitError("No se pudo guardar el empleado.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Panel Principal</h1>
          <p className="mt-2 text-sm text-slate-600">
            Gestiona la plantilla, consulta métricas y administra altas de empleados.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus size={18} />
          Nuevo Empleado
        </button>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Listado de Empleados</h2>
            <p className="text-sm text-slate-500">
              {filteredEmployees.length} resultado(s) de {orderedEmployees.length} registro(s)
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar por nombre, cargo o departamento..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        {isLoading ? <div className="p-8 text-slate-600">Cargando...</div> : null}

        {!isLoading && errorMessage.length > 0 ? (
          <div className="m-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {!isLoading && errorMessage.length === 0 ? (
          <div className="overflow-auto max-h-[700px]">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 sticky top-0 z-10">
                <tr className="text-left text-slate-600">
                  <th className="px-5 py-3 font-semibold">ID</th>
                  <th className="px-5 py-3 font-semibold">Nombre</th>
                  <th className="px-5 py-3 font-semibold">Cargo</th>
                  <th className="px-5 py-3 font-semibold">Departamento</th>
                  <th className="px-5 py-3 font-semibold">Fecha de contratación</th>
                  <th className="px-5 py-3 font-semibold">Calificación</th>
                  <th className="px-5 py-3 font-semibold text-right">Salario base</th>
                  <th className="px-5 py-3 font-semibold text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-700">{employee.id}</td>
                    <td className="px-5 py-3 text-slate-900 font-medium">
                      {employee.first_name} {employee.last_name}
                    </td>
                    <td className="px-5 py-3 text-slate-700">{employee.position}</td>
                    <td className="px-5 py-3 text-slate-700">{employee.department}</td>
                    <td className="px-5 py-3 text-slate-700">{employee.hire_date}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getRatingBadgeClass(
                          employee.performance_rating
                        )}`}
                      >
                        {employee.performance_rating}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-900 text-right font-semibold">
                      {formatCurrency(employee.base_salary)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditEmployee(employee)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-600 transition"
                          aria-label={`Editar empleado ${employee.id}`}
                          title="Editar"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteEmployee(employee.id)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition"
                          aria-label={`Eliminar empleado ${employee.id}`}
                          title="Eliminar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredEmployees.length === 0 ? (
              <div className="px-5 py-8 text-center text-slate-500">
                No se encontraron empleados con los criterios de búsqueda.
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">
                {editingId === null ? "Crear Empleado" : "Editar Empleado"}
              </h3>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="first_name">
                    Nombre
                  </label>
                  <input
                    id="first_name"
                    type="text"
                    value={formData.first_name}
                    onChange={handleInputChange("first_name")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="María"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="last_name">
                    Apellido
                  </label>
                  <input
                    id="last_name"
                    type="text"
                    value={formData.last_name}
                    onChange={handleInputChange("last_name")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="López"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="department">
                    Departamento
                  </label>
                  <select
                    id="department"
                    value={formData.department}
                    onChange={handleInputChange("department")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    disabled={isSubmitting}
                  >
                    <option value={DEPARTMENT_DEFAULT_VALUE}>Seleccione un departamento...</option>
                    {catalogs.map((department) => (
                      <option key={department.id} value={department.name}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="position">
                    Cargo
                  </label>
                  <select
                    id="position"
                    value={formData.position}
                    onChange={handleInputChange("position")}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    disabled={isSubmitting || formData.department === DEPARTMENT_DEFAULT_VALUE}
                  >
                    <option value={POSITION_DEFAULT_VALUE}>Seleccione un cargo...</option>
                    {availablePositions.map((position) => (
                      <option key={position.id} value={position.name}>
                        {position.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="base_salary">
                    Salario base
                  </label>
                  <input
                    id="base_salary"
                    type="number"
                    value={formData.base_salary}
                    onChange={handleInputChange("base_salary")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="42000"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="hire_date">
                    Fecha de contratación
                  </label>
                  <input
                    id="hire_date"
                    type="date"
                    value={formData.hire_date}
                    onChange={handleInputChange("hire_date")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700" htmlFor="performance_rating">
                    Calificación de desempeño (1 a 5)
                  </label>
                  <input
                    id="performance_rating"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={formData.performance_rating}
                    onChange={handleInputChange("performance_rating")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    placeholder="4"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {submitError.length > 0 ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? editingId === null
                      ? "Guardando..."
                      : "Actualizando..."
                    : editingId === null
                    ? "Guardar empleado"
                    : "Actualizar empleado"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default Dashboard;