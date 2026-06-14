import React from 'react';

/**
 * Componente KPICard - Exibe métricas de KPI em formato de card
 * @param {string} title - Título da métrica
 * @param {string|number} value - Valor exibido
 * @param {string} icon - Emoji ou ícone string correspondente
 * @param {string} color - Cor do sotaque lateral (ex: 'blue', 'green', etc.)
 */
const KPICard = ({ title, value, icon, color }) => {
  return (
    <div className={`kpi-card accent-${color}`}>
      <div className="kpi-card-header">
        <span className="kpi-card-title">{title}</span>
        <span className="kpi-card-icon" role="img" aria-label={title}>{icon}</span>
      </div>
      <div className="kpi-card-body">
        <h3 className="kpi-card-value">{value}</h3>
      </div>
    </div>
  );
};

export default KPICard;
