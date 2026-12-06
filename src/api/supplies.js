// Auto-split from src/api.js — domain module: supplies.js
import { getExports, getExport, createExport, updateExport, deleteExport, restoreExport, createExportItem, updateExportItem, deleteExportItem, getExportPayments } from './exports'
import { getExportsChanges } from './changes'
import { BASE_URL, withLangQuery } from './http'
import axios from 'axios'

// --- Supply aliases (new names mapping to existing Export functions) ---
// These provide a migration path: prefer `getSupplies/createSupply/etc` going forward.
export const getSupplies = getExports;
export const getSupply = getExport;
export const createSupply = createExport;
export const updateSupply = updateExport;
export const deleteSupply = deleteExport;
export const restoreSupply = restoreExport;
export const createSupplyItem = createExportItem;
export const updateSupplyItem = updateExportItem;
export const deleteSupplyItem = deleteExportItem;
export const getSupplyPayments = getExportPayments;
export const getSuppliesChanges = getExportsChanges;

// Lightweight duplicate-ticket check used while typing.
// GET /api/supplies/check-ticket?type=&value=&crusherId=&excludeId=
export const checkTicket = ({ type, value, crusherId, excludeId } = {}) => {
  const params = new URLSearchParams();
  if (type) params.append('type', type);
  if (value !== undefined && value !== null) params.append('value', value);
  if (crusherId) params.append('crusherId', crusherId);
  if (excludeId) params.append('excludeId', excludeId);
  return axios.get(withLangQuery(`${BASE_URL}/api/supplies/check-ticket?${params.toString()}`));
};
