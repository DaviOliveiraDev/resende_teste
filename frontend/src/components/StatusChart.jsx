import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  CartesianGrid
} from 'recharts';

/**
 * Componente StatusChart - Gráfico de barras dos atendimentos por status
 * @param {Array} data - Dados formatados [{ status, quantidade }]
 */
const StatusChart = ({ data }) => {
  // Retorna a cor correspondente a cada status
  const getStatusColor = (status) => {
    const s = String(status).toLowerCase();
    if (s.includes('concluido') || s.includes('concluído')) {
      return '#22c55e'; // Verde
    }
    if (s.includes('cancelado')) {
      return '#ef4444'; // Vermelho
    }
    if (s.includes('agendado')) {
      return '#3b82f6'; // Azul
    }
    if (s.includes('em andamento')) {
      return '#f97316'; // Laranja
    }
    if (s.includes('valido') || s.includes('válido')) {
      return '#6366f1'; // Indigo (Cor padrão para dados válidos originais)
    }
    return '#64748b'; // Cinza ardósia padrão
  };

  // Se não houver dados, exibir um aviso amigável
  if (!data || data.length === 0) {
    return (
      <div className="chart-container empty-chart">
        <h3>Atendimentos por Status</h3>
        <p>Nenhum dado de status disponível.</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3>Atendimentos por Status</h3>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="status" 
              tick={{ fill: '#64748b', fontSize: 12 }} 
              stroke="#cbd5e1"
            />
            <YAxis 
              tick={{ fill: '#64748b', fontSize: 12 }} 
              stroke="#cbd5e1"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#ffffff', 
                border: '1px solid #e2e8f0', 
                borderRadius: '8px',
                fontSize: '13px'
              }} 
            />
            <Legend 
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            />
            <Bar 
              dataKey="quantidade" 
              name="Quantidade" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getStatusColor(entry.status)} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatusChart;
