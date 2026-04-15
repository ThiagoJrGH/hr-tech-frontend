export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  department: string;
  position: string;
  base_salary: number;
  hire_date: string;
  performance_rating: number;
}

export type CreateEmployeeInput = Omit<Employee, "id">;