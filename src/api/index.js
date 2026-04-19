import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// ── GET /api/validate?email=&account= ────────────────────────────
// Returns: { active: true/false, plan: "PRO", message: "..." }
export const validateUser = (email, account) =>
  api.get('/api/validate', { params: { email, account } });

// ── GET /api/rules?email=&account= ──────────────────────────────
// Returns: { maxDailyLoss, maxTrades, maxLossStreak }
export const fetchRules = (email, account) =>
  api.get('/api/rules', { params: { email, account } });

// ── POST /api/rules?email=&account= ─────────────────────────────
// Body: { maxDailyLoss, maxTrades, maxLossStreak }
export const saveRules = (email, account, rules) =>
  api.post('/api/rules', rules, { params: { email, account } });

// ── POST /api/status ─────────────────────────────────────────────
// EA sends status here; read it back if your backend exposes GET
export const fetchStatus = (email, account) =>
  api.get('/api/status', { params: { email, account } });

export default api;
