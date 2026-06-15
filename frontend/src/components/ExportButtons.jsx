import React, { useState } from 'react';
import { getAtendimentos } from '../services/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Componente ExportButtons - Botões para exportar dados para CSV e PDF
 * @param {Object} filters - Filtros ativos no momento (busca, status)
 */
const ExportButtons = ({ filters }) => {
  const [exportingCSV, setExportingCSV] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);

  // Busca todos os dados baseados nos filtros vigentes (limit=9999 para trazer todos)
  const fetchAllFilteredData = async () => {
    try {
      const response = await getAtendimentos({
        page: 1,
        limit: 9999,
        busca: filters.busca || undefined,
        status: filters.status || undefined
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Erro ao buscar dados para exportação:', error);
      alert('Ocorreu um erro ao carregar os dados para exportação.');
      return [];
    }
  };

  // Exportar para CSV
  const handleExportCSV = async () => {
    setExportingCSV(true);
    const data = await fetchAllFilteredData();
    setExportingCSV(false);

    if (data.length === 0) {
      alert('Nenhum dado encontrado para exportação.');
      return;
    }

    // Gerar cabeçalho do CSV
    const headers = ['ID', 'Cliente', 'Data', 'Hora', 'Advogado', 'Organização', 'Área Jurídica', 'Status', 'Valor'];
    
    // Mapear linhas
    const rows = data.map(item => [
      item.id,
      `"${(item.cliente || '').replace(/"/g, '""')}"`,
      item.data || '',
      item.hora || '',
      `"${(item.advogado || '').replace(/"/g, '""')}"`,
      `"${(item.organizacao || '').replace(/"/g, '""')}"`,
      `"${(item.area_juridica || '').replace(/"/g, '""')}"`,
      item.status || '',
      item.valor !== null ? item.valor : ''
    ]);

    // Converter para string com quebra de linha windows-friendly
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    // Blob UTF-8 com BOM para Excel identificar acentos corretamente
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const todayStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `atendimentos_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Exportar para PDF
  const handleExportPDF = async () => {
    setExportingPDF(true);
    const data = await fetchAllFilteredData();
    setExportingPDF(false);

    if (data.length === 0) {
      alert('Nenhum dado encontrado para exportação.');
      return;
    }

    const doc = new jsPDF();
    const todayDate = new Date().toLocaleDateString('pt-BR');
    const todayStr = new Date().toISOString().slice(0, 10);

    // Título do PDF
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`Relatório de Atendimentos — Escritório Jurídico`, 14, 15);
    
    // Subtítulo e Meta
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Gerado em: ${todayDate} | Filtros ativos - Busca: "${filters.busca || 'Nenhuma'}" | Status: "${filters.status || 'Todos'}"`, 14, 21);

    // Mapear linhas para autotable
    const tableRows = data.map(item => [
      item.cliente || '-',
      item.data ? item.data.split('-').reverse().join('/') : '-',
      item.hora || '-',
      item.advogado || 'Não informado',
      item.area_juridica || '-',
      item.status || '-',
      item.valor !== null ? `R$ ${parseFloat(item.valor).toFixed(2).replace('.', ',')}` : 'R$ 0,00'
    ]);

    // Tabela
    autoTable(doc, {
      startY: 26,
      head: [['Cliente', 'Data', 'Hora', 'Advogado', 'Área Jurídica', 'Status', 'Valor']],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontStyle: 'bold' }, // Indigo cor da marca
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 40 }, // Cliente
        1: { cellWidth: 22 }, // Data
        2: { cellWidth: 15 }, // Hora
        3: { cellWidth: 45 }, // Advogado
        4: { cellWidth: 25 }, // Área Jurídica
        5: { cellWidth: 20 }, // Status
        6: { cellWidth: 23 }  // Valor
      }
    });

    // Rodapé de registros
    const finalY = doc.lastAutoTable.finalY || 30;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Total de registros: ${data.length}`, 14, finalY + 10);

    doc.save(`atendimentos_${todayStr}.pdf`);
  };

  return (
    <div className="export-buttons-container">
      <button 
        onClick={handleExportCSV} 
        disabled={exportingCSV}
        className="btn-export btn-csv"
      >
        {exportingCSV ? 'Exportando...' : 'Exportar CSV'}
      </button>
      <button 
        onClick={handleExportPDF} 
        disabled={exportingPDF}
        className="btn-export btn-pdf"
      >
        {exportingPDF ? 'Exportando...' : 'Exportar PDF'}
      </button>
    </div>
  );
};

export default ExportButtons;
