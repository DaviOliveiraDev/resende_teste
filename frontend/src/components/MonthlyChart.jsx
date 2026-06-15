import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from 'recharts';

/**
 * Componente MonthlyChart - Gráfico de linha da evolução mensal
 * @param {Array} data - Dados formatados [{ mes, quantidade }]
 */
const MonthlyChart = ({ data }) => {
  // Se não houver dados, exibir um aviso amigável
  if (!data || data.length === 0) {
    return (
      <div className="chart-container empty-chart">
        <h3>Evolução Mensal</h3>
        <p>Nenhum dado mensal disponível.</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3>Evolução Mensal</h3>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="mes" 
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
            <Line
              type="monotone"
              dataKey="quantidade"
              name="Atendimentos"
              stroke="#6366f1"
              strokeWidth={3}
              activeDot={{ r: 8 }}
              dot={{ stroke: '#6366f1', strokeWidth: 2, r: 4, fill: '#ffffff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MonthlyChart;
