import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

/**
 * Busca a lista paginada e filtrada de atendimentos
 * @param {Object} params - Query parameters (page, limit, busca, status)
 */
export const getAtendimentos = (params) => {
  return api.get('/atendimentos', { params });
};

/**
 * Busca as métricas consolidadas dos atendimentos para o dashboard
 */
export const getMetricas = () => {
  return api.get('/metricas');
};

export default api;
