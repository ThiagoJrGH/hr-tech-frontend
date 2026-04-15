import { useEffect, useMemo, useState } from "react";
import {
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Sparkles,
  Target
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getInsights } from "../services/ai.service";
import type { AiDepartmentInsight, AiInsightsResponse } from "../types/ai";

const SESSION_STORAGE_KEY = "hrtech_ai_insights_cache";

const riskLabel = (risk: AiDepartmentInsight["salary_equity_assessment"]): string => {
  if (risk === "LOW_RISK") {
    return "Riesgo bajo";
  }
  if (risk === "MEDIUM_RISK") {
    return "Riesgo medio";
  }
  return "Riesgo alto";
};

const alignmentLabel = (alignment: AiDepartmentInsight["performance_alignment"]): string => {
  if (alignment === "ALIGNED") {
    return "Alineado";
  }
  if (alignment === "PARTIALLY_ALIGNED") {
    return "Parcialmente alineado";
  }
  return "Desalineado";
};

const riskClass = (risk: AiDepartmentInsight["salary_equity_assessment"]): string => {
  if (risk === "LOW_RISK") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (risk === "MEDIUM_RISK") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-red-50 text-red-700 border-red-200";
};

const RiskIcon = ({ risk }: { risk: AiDepartmentInsight["salary_equity_assessment"] }) => {
  if (risk === "LOW_RISK") {
    return <ShieldCheck size={16} />;
  }
  if (risk === "MEDIUM_RISK") {
    return <ShieldQuestion size={16} />;
  }
  return <ShieldAlert size={16} />;
};

const AiInsights = () => {
  const navigate = useNavigate();

  const [data, setData] = useState<AiInsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");

  useEffect(() => {
    const cached = sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (!cached) {
      return;
    }

    try {
      const parsed: unknown = JSON.parse(cached);

      if (typeof parsed === "object" && parsed !== null) {
        setData(parsed as AiInsightsResponse);
      }
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  const handleGenerateInsights = async (): Promise<void> => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await getInsights();
      setData(response);
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(response));
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("sesión")) {
          navigate("/login", { replace: true });
          return;
        }
        setErrorMessage(error.message);
      } else {
        setErrorMessage("No se pudo completar el análisis de IA.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDepartments = useMemo(() => {
    if (!data?.departments) {
      return [];
    }

    const normalized = departmentFilter.trim().toLowerCase();

    if (normalized.length === 0) {
      return data.departments;
    }

    return data.departments.filter((item) => item.department.toLowerCase().includes(normalized));
  }, [data, departmentFilter]);

  const hasData = data !== null;
  const hasDepartments = filteredDepartments.length > 0;

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Análisis de Equidad Salarial</h1>
          <p className="mt-2 text-sm text-slate-600">
            Evaluación inteligente de compensación y alineación entre desempeño y salario.
          </p>
        </div>

        {hasData ? (
          <button
            type="button"
            onClick={handleGenerateInsights}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Actualizar Análisis
          </button>
        ) : null}
      </header>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex items-center gap-3 text-slate-700">
          <LoaderCircle className="animate-spin" size={22} />
          <span>Analizando datos con IA...</span>
        </div>
      ) : null}

      {!isLoading && errorMessage.length > 0 ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {errorMessage}
        </div>
      ) : null}

      {!isLoading && !hasData && errorMessage.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 shadow-sm text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <Sparkles size={24} />
          </div>
          <h2 className="text-xl font-semibold text-slate-900">Aún no hay un análisis generado</h2>
          <p className="mt-2 text-sm text-slate-600">
            Genera el informe para obtener recomendaciones de equidad salarial por departamento.
          </p>
          <button
            type="button"
            onClick={handleGenerateInsights}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-500 transition"
          >
            <Sparkles size={18} />
            Generar Análisis de IA
          </button>
        </div>
      ) : null}

      {!isLoading && hasData ? (
        <>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Resumen General</h2>
            <p className="mt-3 text-slate-700 leading-relaxed">{data.global_summary}</p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Acciones de Optimización Presupuestaria</h2>
            <ul className="mt-4 space-y-2">
              {data.budget_optimization_actions.map((action, index) => (
                <li
                  key={`${action}-${index}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700"
                >
                  {action}
                </li>
              ))}
            </ul>
          </article>

          <article className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Evaluación por Departamento</h2>
              <div className="w-full md:w-80">
                <input
                  type="text"
                  value={departmentFilter}
                  onChange={(event) => setDepartmentFilter(event.target.value)}
                  placeholder="Filtrar por departamento..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>

            {hasDepartments ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredDepartments.map((item, index) => (
                  <div
                    key={`${item.department}-${index}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">{item.department}</h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${riskClass(
                          item.salary_equity_assessment
                        )}`}
                      >
                        <RiskIcon risk={item.salary_equity_assessment} />
                        {riskLabel(item.salary_equity_assessment)}
                      </span>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-indigo-700 text-sm">
                      <Target size={16} />
                      <span>
                        Alineación desempeño/salario: {alignmentLabel(item.performance_alignment)}
                      </span>
                    </div>

                    <div className="mt-4">
                      <p className="text-sm font-semibold text-slate-800 mb-2">Recomendaciones</p>
                      <ul className="space-y-2">
                        {item.recommendations.map((recommendation, recIndex) => (
                          <li
                            key={`${item.department}-rec-${recIndex}`}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                          >
                            {recommendation}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
                No hay departamentos que coincidan con el filtro aplicado.
              </div>
            )}
          </article>
        </>
      ) : null}
    </section>
  );
};

export default AiInsights;