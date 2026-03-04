import type {
  ApiResponse,
  Company,
  CompanyWithShareholders,
  CreateCompanyPayload,
  ShareholderInput,
} from '../types';

const BASE = import.meta.env.REACT_APP_API_URL ?? 'http://localhost:5000';

async function handleResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const data: ApiResponse<T> = await res.json();
  if (!res.ok) throw new Error(data.message ?? `HTTP ${res.status}`);
  return data;
}

export const companyApi = {
  create: (payload: CreateCompanyPayload) =>
    fetch(`${BASE}/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => handleResponse<Company>(r)),

  update: (id: number, payload: CreateCompanyPayload) =>
    fetch(`${BASE}/companies/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => handleResponse<Company>(r)),

  saveShareholders: (id: number, shareholders: ShareholderInput[]) =>
    fetch(`${BASE}/companies/${id}/shareholders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareholders }),
    }).then((r) => handleResponse<CompanyWithShareholders>(r)),

  getAll: () =>
    fetch(`${BASE}/companies`).then((r) => handleResponse<CompanyWithShareholders[]>(r)),

  getById: (id: number) =>
    fetch(`${BASE}/companies/${id}`).then((r) => handleResponse<CompanyWithShareholders>(r)),
};
