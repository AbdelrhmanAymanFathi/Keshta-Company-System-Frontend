// Auto-split from src/api.js — domain module: equipment.js
import axios from 'axios'
import { BASE_URL, withLangQuery } from './http'

// === Equipment ===
// Manage company-owned and rented equipment
export const getEquipments = (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.page !== undefined && params.page !== null) queryParams.append('page', params.page.toString());
  const pageSize = params.pageSize ?? params.perPage;
  if (pageSize !== undefined && pageSize !== null) queryParams.append('pageSize', pageSize.toString());
  const q = params.q ?? '';
  if (q) queryParams.append('q', q);
  // Support filtering by contractorId or isCompanyOwned flag
  if (typeof params.isCompanyOwned !== 'undefined') queryParams.append('isCompanyOwned', params.isCompanyOwned ? 'true' : 'false');
  if (params.contractorId) queryParams.append('contractorId', params.contractorId);
  const url = withLangQuery(`${BASE_URL}/api/equipment`, Object.fromEntries(queryParams.entries()));
  return axios.get(url, params.signal ? { signal: params.signal } : undefined);
};

export const getEquipment = (id) =>
  axios.get(`${BASE_URL}/api/equipment/${id}`);

export const createEquipment = (data) =>
  axios.post(`${BASE_URL}/api/equipment`, data);

export const updateEquipment = (id, data) =>
  axios.patch(`${BASE_URL}/api/equipment/${id}`, data);

export const deleteEquipment = (id, params = {}) => {
  const query = new URLSearchParams();
  if (params.mode) query.append('mode', params.mode);
  const q = query.toString();
  return axios.delete(`${BASE_URL}/api/equipment/${id}${q ? `?${q}` : ''}`);
};
