// Auto-split from src/api.js — domain module: systemChangeLogs.js
import axios from 'axios'
import { BASE_URL, withLangQuery } from './http'

// --- System Change Log API ---

export const getSystemChangeLogs = (params = {}) =>
  axios.get(withLangQuery(`${BASE_URL}/api/system-change-logs`), { params });

export const approveChangeLog = (id) =>
  axios.post(withLangQuery(`${BASE_URL}/api/system-change-logs/${id}/approve`));

export const rejectChangeLog = (id, notes) =>
  axios.post(withLangQuery(`${BASE_URL}/api/system-change-logs/${id}/reject`), { notes });

export const createSystemChangeLog = (data) =>
  axios.post(withLangQuery(`${BASE_URL}/api/system-change-logs`), data);
