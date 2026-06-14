const fs = require('fs');
const path = require('path');

// Read the atendimentos.json file once at startup
const atendimentosPath = path.join(__dirname, '..', 'data', 'atendimentos.json');
let atendimentos = [];

try {
  const data = fs.readFileSync(atendimentosPath, 'utf-8');
  atendimentos = JSON.parse(data);
  console.log(`Carregados ${atendimentos.length} atendimentos na inicialização.`);
} catch (error) {
  console.error("Erro ao carregar atendimentos.json:", error);
}

/**
 * Retorna lista de atendimentos paginada e filtrada
 */
function getAtendimentos(req, res) {
  const { page = '1', limit = '10', busca = '', status = '' } = req.query;

  // Validar se page e limit são números inteiros válidos e maiores que zero
  const pageNumber = parseInt(page, 10);
  const limitNumber = parseInt(limit, 10);

  if (isNaN(pageNumber) || pageNumber <= 0 || isNaN(limitNumber) || limitNumber <= 0) {
    return res.status(400).json({ error: "Os parâmetros 'page' e 'limit' devem ser números inteiros válidos maiores que 0." });
  }

  // Filtragem dos registros
  let filtered = atendimentos;

  // Filtro por status (exato)
  if (status) {
    const normalizedStatus = status.toLowerCase();
    filtered = filtered.filter(item => 
      item.status && item.status.toLowerCase() === normalizedStatus
    );
  }

  // Filtro por busca textual livre (cliente, advogado, area_juridica)
  if (busca) {
    const searchStr = busca.toLowerCase();
    filtered = filtered.filter(item => {
      const matchCliente = item.cliente && item.cliente.toLowerCase().includes(searchStr);
      const matchAdvogado = item.advogado && item.advogado.toLowerCase().includes(searchStr);
      const matchArea = item.area_juridica && item.area_juridica.toLowerCase().includes(searchStr);
      return matchCliente || matchAdvogado || matchArea;
    });
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNumber);
  const startIndex = (pageNumber - 1) * limitNumber;
  const endIndex = startIndex + limitNumber;
  const paginatedData = filtered.slice(startIndex, endIndex);

  return res.json({
    data: paginatedData,
    total,
    page: pageNumber,
    totalPages: Math.max(1, totalPages),
    limit: limitNumber
  });
}

/**
 * Calcula e retorna métricas consolidadas dos atendimentos
 */
function getMetricas(req, res) {
  const totalAtendimentos = atendimentos.length;
  
  let totalConcluidos = 0;
  let totalCancelados = 0;
  let receitaTotal = 0;
  const statusCounts = {};
  const porMesMap = {};

  atendimentos.forEach(item => {
    // Somar receita (tratar null/undefined como 0)
    const valor = parseFloat(item.valor);
    if (!isNaN(valor)) {
      receitaTotal += valor;
    }

    // Contar status específicos e montar mapa geral de status
    const status = item.status || "Não informado";
    statusCounts[status] = (statusCounts[status] || 0) + 1;

    if (status.toLowerCase() === 'concluído' || status.toLowerCase() === 'concluido') {
      totalConcluidos++;
    } else if (status.toLowerCase() === 'cancelado') {
      totalCancelados++;
    }

    // Agrupamento mensal por MM/AAAA
    if (item.data) {
      const dateParts = item.data.split('-'); // YYYY-MM-DD
      if (dateParts.length >= 2) {
        const year = dateParts[0];
        const month = dateParts[1];
        const key = `${year}-${month}`; // Chave YYYY-MM para ordenação cronológica
        porMesMap[key] = (porMesMap[key] || 0) + 1;
      }
    }
  });

  // Converter mapa de status em array [{ status, quantidade }]
  const porStatus = Object.keys(statusCounts).map(status => ({
    status,
    quantidade: statusCounts[status]
  }));

  // Ordenar meses cronologicamente e formatar como MM/AAAA
  const sortedMonthKeys = Object.keys(porMesMap).sort();
  const porMes = sortedMonthKeys.map(key => {
    const [year, month] = key.split('-');
    return {
      mes: `${month}/${year}`,
      quantidade: porMesMap[key]
    };
  });

  return res.json({
    totalAtendimentos,
    totalConcluidos,
    totalCancelados,
    receitaTotal: Number(receitaTotal.toFixed(2)),
    porStatus,
    porMes
  });
}

module.exports = {
  getAtendimentos,
  getMetricas
};
