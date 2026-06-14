import React, { useState } from 'react';

/**
 * Componente AtendimentosTable - Tabela interativa para listagem de atendimentos
 * @param {Array} data - Dados da página atual
 * @param {number} page - Página atual
 * @param {number} totalPages - Total de páginas
 * @param {boolean} loading - Estado de carregamento
 * @param {string} error - Estado de erro (mensagem)
 * @param {string} busca - Valor de busca atual
 * @param {Function} setBusca - Função para atualizar termo de busca
 * @param {string} statusFilter - Status selecionado para filtro
 * @param {Function} setStatusFilter - Função para atualizar filtro de status
 * @param {Function} setPage - Função para alterar página
 * @param {Function} refetch - Função de recarregamento (para botão retry)
 * @param {Array} availableStatuses - Lista de status cadastrados (para preencher o select de forma dinâmica)
 */
const AtendimentosTable = ({
  data,
  page,
  totalPages,
  loading,
  error,
  busca,
  setBusca,
  statusFilter,
  setStatusFilter,
  setPage,
  refetch,
  availableStatuses = []
}) => {
  const [localSearch, setLocalSearch] = useState(busca);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' ou 'desc'

  // Atualiza a busca com atraso controlado pelo hook (debounce)
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    setBusca(value); // Repassa para o estado superior
    setPage(1); // Reseta para a primeira página ao buscar
  };

  // Atualiza o filtro de status
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1); // Reseta para a primeira página ao filtrar
  };

  // Alterna a ordenação
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Formata o valor monetário de forma segura (nossos dados têm valor = null)
  const formatCurrency = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'R$ 0,00';
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  // Formata a data (YYYY-MM-DD para DD/MM/YYYY)
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Classe CSS do badge baseada no valor do status
  const getStatusBadgeClass = (status) => {
    const s = String(status || '').toLowerCase();
    if (s.includes('concluido') || s.includes('concluído')) return 'badge-success';
    if (s.includes('cancelado')) return 'badge-danger';
    if (s.includes('agendado')) return 'badge-info';
    if (s.includes('em andamento')) return 'badge-warning';
    if (s.includes('valido') || s.includes('válido')) return 'badge-primary';
    return 'badge-secondary';
  };

  // Ordena os dados em memória (sobre a página atual)
  const sortedData = React.useMemo(() => {
    if (!sortField) return data;
    const sorted = [...data];
    sorted.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
    });
    return sorted;
  }, [data, sortField, sortOrder]);

  return (
    <div className="table-wrapper">
      <div className="table-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar por cliente, advogado..."
            value={localSearch}
            onChange={handleSearchChange}
            className="input-search"
          />
        </div>
        
        <div className="status-box">
          <select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="select-status"
          >
            <option value="">Todos os Status</option>
            {availableStatuses.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Renderização condicional de acordo com o estado da requisição */}
      {error ? (
        <div className="table-state-error">
          <p className="error-message">⚠️ Erro ao carregar dados: {error}</p>
          <button onClick={refetch} className="btn-retry">Tentar Novamente</button>
        </div>
      ) : loading ? (
        <div className="table-skeleton-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Data</th>
                <th>Hora</th>
                <th>Advogado</th>
                <th>Área Jurídica</th>
                <th>Status</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {[...Array(6)].map((_, idx) => (
                <tr key={idx} className="skeleton-row">
                  <td><div className="skeleton skeleton-text"></div></td>
                  <td><div className="skeleton skeleton-text"></div></td>
                  <td><div className="skeleton skeleton-text"></div></td>
                  <td><div className="skeleton skeleton-text"></div></td>
                  <td><div className="skeleton skeleton-text"></div></td>
                  <td><div className="skeleton skeleton-badge"></div></td>
                  <td><div className="skeleton skeleton-text"></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : sortedData.length === 0 ? (
        <div className="table-state-empty">
          <p>Nenhum atendimento encontrado.</p>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('cliente')} className="sortable">
                    Cliente {sortField === 'cliente' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                  </th>
                  <th onClick={() => handleSort('data')} className="sortable">
                    Data {sortField === 'data' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                  </th>
                  <th>Hora</th>
                  <th onClick={() => handleSort('advogado')} className="sortable">
                    Advogado {sortField === 'advogado' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                  </th>
                  <th>Área Jurídica</th>
                  <th>Status</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {sortedData.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.cliente || '-'}</td>
                    <td>{formatDate(item.data)}</td>
                    <td>{item.hora || '-'}</td>
                    <td>{item.advogado || <span className="text-muted">Não informado</span>}</td>
                    <td>{item.area_juridica || <span className="text-muted">-</span>}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                        {item.status || 'Padrão'}
                      </span>
                    </td>
                    <td className="font-mono">{formatCurrency(item.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-pagination">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-pagination"
            >
              Anterior
            </button>
            <span className="pagination-info">
              Página <strong>{page}</strong> de <strong>{totalPages}</strong>
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-pagination"
            >
              Próximo
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AtendimentosTable;
