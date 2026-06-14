import { useState, useEffect, useCallback } from 'react';
import { getAtendimentos } from '../services/api';

/**
 * Hook customizado para gerenciar a busca de atendimentos paginados e filtrados
 * @param {number} page - Página atual
 * @param {string} busca - Termo de busca textual
 * @param {string} status - Status para filtragem exata
 */
export const useAtendimentos = (page, busca, status) => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [debouncedBusca, setDebouncedBusca] = useState(busca);

  // Efeito para debounce de 400ms no termo de busca textual
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedBusca(busca);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [busca]);

  // Função para carregar os dados da API
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAtendimentos({
        page,
        limit: 10,
        busca: debouncedBusca,
        status: status || undefined
      });
      
      const { data: records, total: totalCount, totalPages: pages } = response.data;
      setData(records || []);
      setTotal(totalCount || 0);
      setTotalPages(pages || 1);
    } catch (err) {
      console.error('Erro na requisição de atendimentos:', err);
      setError(err.response?.data?.error || err.message || 'Erro ao carregar atendimentos.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedBusca, status]);

  // Carregar dados quando os parâmetros mudarem
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    total,
    totalPages,
    loading,
    error,
    refetch: fetchData
  };
};

export default useAtendimentos;
