export type SalaryEquityAssessment = "LOW_RISK" | "MEDIUM_RISK" | "HIGH_RISK";
export type PerformanceAlignment = "ALIGNED" | "PARTIALLY_ALIGNED" | "MISALIGNED";

export interface AiDepartmentInsight {
  department: string;
  salary_equity_assessment: SalaryEquityAssessment;
  performance_alignment: PerformanceAlignment;
  recommendations: string[];
}

export interface AiInsightsResponse {
  global_summary: string;
  budget_optimization_actions: string[];
  departments: AiDepartmentInsight[];
}