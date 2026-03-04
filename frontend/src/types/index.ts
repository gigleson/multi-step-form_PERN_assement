export type CompanyStatus = 'draft' | 'complete';

export interface Company {
  id: number;
  company_name: string;
  num_shareholders: number;
  total_capital: string;
  status: CompanyStatus;
  created_at: string;
  updated_at: string;
}

export interface Shareholder {
  id: number;
  company_id: number;
  first_name: string;
  last_name: string;
  nationality: string;
}

export interface CompanyWithShareholders extends Company {
  shareholders: Shareholder[];
}

export interface ShareholderInput {
  first_name: string;
  last_name: string;
  nationality: string;
}

export interface CreateCompanyPayload {
  company_name: string;
  num_shareholders: number;
  total_capital: number;
}

export interface DraftState {
  company_id?: number;
  company_name?: string;
  num_shareholders?: number;
  total_capital?: number;
  completed?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}
