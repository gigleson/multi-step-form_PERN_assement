export type CompanyStatus = 'draft' | 'complete';

export interface Company {
  id: number;
  company_name: string;
  num_shareholders: number;
  total_capital: string; // NUMERIC comes back as string from pg
  status: CompanyStatus;
  created_at: Date;
  updated_at: Date;
}

export interface Shareholder {
  id: number;
  company_id: number;
  first_name: string;
  last_name: string;
  nationality: string;
  created_at: Date;
  updated_at: Date;
}

export interface CompanyWithShareholders extends Company {
  shareholders: Shareholder[];
}

// Request body types
export interface CreateCompanyBody {
  company_name: string;
  num_shareholders: number;
  total_capital: number;
}

export interface SaveShareholdersBody {
  shareholders: Array<{
    first_name: string;
    last_name: string;
    nationality: string;
  }>;
}

// API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}
