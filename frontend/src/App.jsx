import React, { useState, useEffect } from 'react';
import KPICard from './components/KPICard';
import StatusChart from './components/StatusChart';
import MonthlyChart from './components/MonthlyChart';
import AtendimentosTable from './components/AtendimentosTable';
import ExportButtons from './components/ExportButtons';
import { getMetricas } from './services/api';
import useAtendimentos from './hooks/useAtendimentos';

function App() {
  const [busca, setBusca] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // Estado para as métricas do dashboard
  const [metrics, setMetrics] = useState({
    totalAtendimentos: 0,
    totalConcluidos: 0,
    totalCancelados: 0,
    receitaTotal: 0,
    porStatus: [],
    porMes: []
  });
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState(null);

  // Hook para carregar dados da tabela paginada
  const {
    data,
    total,
    totalPages,
    loading,
    error,
    refetch
  } = useAtendimentos(page, busca, statusFilter);

  // Buscar métricas da API
  const fetchMetrics = async () => {
    setMetricsLoading(true);
    setMetricsError(null);
    try {
      const response = await getMetricas();
      setMetrics(response.data);
    } catch (err) {
      console.error('Erro ao carregar métricas:', err);
      setMetricsError(err.response?.data?.error || err.message || 'Erro ao carregar métricas.');
    } finally {
      setMetricsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  // Recarrega todos os dados
  const handleReloadAll = () => {
    fetchMetrics();
    refetch();
  };

  // Formatação amigável para exibição
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  // Coleta os status únicos da API de métricas para preenchimento dinâmico
  const availableStatuses = metrics.porStatus.map(item => item.status);

  return (
    <div className="app-container">
      {/* Cabeçalho */}
      <header className="app-header">
        <div className="header-content">
          <div className="brand">
            <h1>Resende & Associados</h1>
            <p>Painel de Atendimentos Jurídicos</p>
          </div>
          <div className="header-actions">
            <button onClick={handleReloadAll} className="btn-refresh" title="Atualizar Painel">
              🔄 Sincronizar
            </button>
          </div>
        </div>
      </header>

      {/* Grid de KPIs do Dashboard */}
      <section className="dashboard-kpis">
        {metricsLoading ? (
          <div className="kpi-skeleton-grid">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="kpi-card-skeleton skeleton"></div>
            ))}
          </div>
        ) : metricsError ? (
          <div className="dashboard-error-alert">
            <p>⚠️ Erro ao carregar métricas do dashboard: {metricsError}</p>
          </div>
        ) : (
          <div className="kpi-grid">
            <KPICard
              title="Total de Atendimentos"
              value={metrics.totalAtendimentos}
              icon="📁"
              color="indigo"
            />
            <KPICard
              title="Atendimentos Concluídos"
              value={metrics.totalConcluidos}
              icon="✅"
              color="green"
            />
            <KPICard
              title="Atendimentos Cancelados"
              value={metrics.totalCancelados}
              icon="❌"
              color="red"
            />
            <KPICard
              title="Faturamento Acumulado"
              value={formatCurrency(metrics.receitaTotal)}
              icon="💰"
              color="emerald"
            />
          </div>
        )}
      </section>

      {/* Seção de Gráficos */}
      <section className="dashboard-charts">
        {metricsLoading ? (
          <div className="charts-skeleton-grid">
            <div className="chart-skeleton skeleton"></div>
            <div className="chart-skeleton skeleton"></div>
          </div>
        ) : metricsError ? (
          null
        ) : (
          <div className="charts-grid">
            <StatusChart data={metrics.porStatus} />
            <MonthlyChart data={metrics.porMes} />
          </div>
        )}
      </section>

      {/* Tabela de Agendamentos e Exportação */}
      <section className="appointments-section">
        <div className="section-header">
          <div className="section-title">
            <h2>Registros de Agendamentos</h2>
            <p className="section-subtitle">Exibindo {data.length} de {total} registros filtrados</p>
          </div>
          <div className="section-actions">
            {/* Passa filtros ativos para os botões de exportação */}
            <ExportButtons filters={{ busca, status: statusFilter }} />
          </div>
        </div>

        <AtendimentosTable
          data={data}
          page={page}
          totalPages={totalPages}
          loading={loading}
          error={error}
          busca={busca}
          setBusca={setBusca}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          setPage={setPage}
          refetch={refetch}
          availableStatuses={availableStatuses}
        />
      </section>
    </div>
  );
}

export default App;
