# Painel de Atendimentos Jurídicos — Resende & Associados

Esta aplicação é uma plataforma full-stack desenvolvida para um escritório de advocacia, permitindo visualizar métricas consolidadas em um dashboard, listar registros de agendamentos em uma tabela paginada com buscas e filtros, e exportar relatórios em formato CSV e PDF.

---

## 1. Como executar o Back-End

O servidor back-end foi desenvolvido em Node.js com Express e gerencia os dados a partir de um arquivo JSON.

```bash
# 1. Entre na pasta do back-end
cd backend

# 2. Instale as dependências
npm install

# 3. Inicie o servidor em modo de desenvolvimento (usando nodemon)
npm run dev
```

* O servidor estará disponível e respondendo requisições da API REST na porta **3001**: [http://localhost:3001](http://localhost:3001).
* **Endpoints principais**:
  * `GET /api/atendimentos` — Lista paginada e filtrada de atendimentos.
  * `GET /api/metricas` — KPIs e dados estruturados para os gráficos.

---

## 2. Como executar o Front-End

O front-end é uma aplicação React moderna construída utilizando a ferramenta de build rápida Vite.

```bash
# 1. Entre na pasta do front-end
cd frontend

# 2. Instale as dependências
npm install

# 3. Inicie a aplicação em modo de desenvolvimento
npm run dev
```

* A aplicação estará disponível no navegador no endereço: [http://localhost:5173](http://localhost:5173).

---

## 3. Dependências e Justificativas

### Back-End:
* **express**: Framework web leve e minimalista para Node.js, escolhido para estruturar as rotas HTTP e controladores de forma rápida.
* **cors**: Middleware para habilitar o compartilhamento de recursos de origem cruzada (CORS), essencial para permitir que o front-end (porta `5173`) consuma os recursos do back-end (porta `3001`).
* **nodemon**: Ferramenta de desenvolvimento que monitora alterações nos arquivos do servidor e o reinicia automaticamente, agilizando o ciclo de desenvolvimento.

### Front-End:
* **axios**: Cliente HTTP baseado em promessas, utilizado por sua facilidade de uso, configuração de interceptadores e tratamento automático de transformações JSON.
* **recharts**: Biblioteca de gráficos construída sob componentes React, escolhida por sua sintaxe declarativa e facilidade de criar layouts responsivos e animados para dashboards.
* **jspdf**: Biblioteca javascript para geração de documentos PDF no lado do cliente, fornecendo APIs de baixo nível para construção de documentos.
* **jspdf-autotable**: Extensão para o jsPDF que facilita o design e a paginação automática de tabelas a partir de coleções de dados de forma simples e profissional.

---

## 4. Decisões Técnicas

* **Undeclared CRA (Vite em vez de Create React App)**: Escolheu-se o Vite por possuir um servidor de desenvolvimento baseado em ES Modules nativos, oferecendo inicialização instantânea e Hot Module Replacement (HMR) extremamente veloz se comparado ao Webpack do antigo CRA.
* **Recharts**: Oferece uma integração nativa impecável com React, permitindo que cada pedaço do gráfico (eixos, linhas, barras) seja customizado declarativamente como componente React, evitando manipulação direta de DOM.
* **jsPDF + AutoTable**: Selecionados para realizar exportação diretamente no navegador do cliente sem sobrecarregar o processamento no back-end. A extensão AutoTable resolve de forma automatizada o cálculo de largura de colunas e quebra de páginas.
* **Paginação Server-Side**: Implementada diretamente em memória no controlador do Express (`atendimentosController.js`). O front-end envia parâmetros `page` e `limit`, e o servidor fatia a base de dados (`.slice()`) e retorna metadados completos (`total`, `page`, `totalPages`), permitindo trabalhar com bases de dados maiores sem trafegar arquivos inteiros pela rede.
* **Debounce de Busca**: Implementado no hook personalizado `useAtendimentos.js` usando um temporizador (`setTimeout` de 400ms). Se o usuário digita rapidamente no input, o temporizador é limpo e reiniciado, enviando a requisição HTTP somente quando o usuário para de digitar por mais de 400ms. Isso reduz a carga no servidor e economiza banda.
* **Carregamento Único em Memória**: O arquivo `atendimentos.json` é lido de forma síncrona uma única vez no início do módulo `atendimentosController.js`. Os filtros de busca e paginação subsequentes operam diretamente sobre o array em memória, eliminando chamadas repetidas ao disco que prejudicariam a performance e a escalabilidade.

---

## 5. Limitações e Melhorias Futuras

* **Falta de Autenticação**: A aplicação não possui login ou controle de acessos baseados em permissões (RBAC). Futuramente, poderiam ser implementados JWT e cookies seguros.
* **Persistência de Dados**: Os dados estão estáticos em formato JSON. Seria recomendada a integração com um banco de dados real (como PostgreSQL ou MongoDB) para permitir operações de criação (Create), atualização (Update) e exclusão (Delete) de forma persistente.
* **Ausência de Testes Automatizados**: Não foram incluídos testes unitários (ex: Jest/Vitest) ou de integração/fim-a-fim (ex: Cypress/Playwright). Adicionar testes garantiria a robustez do fluxo de dados.
* **Cache de Métricas**: As métricas são recalculadas a cada requisição para `/api/metricas`. Para bases gigantescas, uma estratégia de cache em memória ou pré-agregação seria recomendada.

---

## 6. Análise e Qualidade de Dados (Observações)

Os dados fornecidos em `atendimentos.xlsx` foram convertidos sem quaisquer adições, supressões ou modificações artificiais, preservando as características originais do arquivo:
1. **Ausência de Advogados**: Em 63 dos 499 atendimentos válidos, a coluna de advogado (`Responsável pelo agendamento`) estava em branco. A aplicação trata essa ausência exibindo amigavelmente `"Não informado"` na tabela e permite exportá-los em formato vazio no CSV/PDF.
2. **Dados Financeiros e Áreas Jurídicas**: O arquivo original não possuía colunas referentes ao `Valor` de honorários ou `Área Jurídica` (a coluna `Serviço` estava inteiramente em branco). Consequentemente, para manter a fidelidade e não fabricar dados fictícios:
   * A `Área Jurídica` é exibida como `-` na tabela.
   * O `Valor` é exibido como `R$ 0,00` e o faturamento total acumulado no dashboard é apresentado como `R$ 0,00`.
3. **Uniformidade de Status**: A coluna de status original contém unicamente a palavra `"Válido"`. Desta forma, o dashboard exibe corretamente zero atendimentos nos KPIs de "Concluído" e "Cancelado", e o gráfico de status demonstra unicamente o volume agrupado em `"Válido"`.
