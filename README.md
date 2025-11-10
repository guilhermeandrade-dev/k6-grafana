# K6 Test Dashboard

Dashboard web para configuração, execução e visualização de testes de carga com K6, Grafana e InfluxDB.

---

## 1. Pré-requisitos e Instalação

### Requisitos
- Docker e Docker Compose instalados
- Node.js v16+ instalado

### Instalar Dependências

```bash
npm install
```

---

## 2. Subir os Containers

### Ambiente de Desenvolvimento (com hot-reload)

```bash
docker-compose up --build -d
```

### Ambiente de Produção

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

### Verificar Status

```bash
docker-compose ps
```

### Acessar Serviços
- **Dashboard**: http://localhost:4000
- **Grafana**: http://localhost:3000 (admin/admin)
- **InfluxDB**: http://localhost:8086

---

## 3. Funções das Abas

### Aba "Configuração"

**Tipo de Teste**: Escolha um preset (Smoke, Load, Stress, Spike) ou configure manualmente.

**Stages**: Configure as fases do teste:
- **Duração**: Quanto tempo a fase vai durar (ex: 1m, 30s, 2m)
- **Target VUs**: Quantos usuários simultâneos devem estar ativos

**Thresholds**: Defina critérios de sucesso do teste:
- **P95**: 95% das requisições devem responder abaixo do tempo definido
- **Taxa de Erro**: Percentual máximo de erros permitidos
- **Checks Pass**: Percentual mínimo de validações que devem passar
- **P99 por Etapa**: Thresholds específicos para Login, Upload e Logout

**Upload CSV de Usuários**: Arquivo CSV com as credenciais dos usuários para teste.
- Colunas obrigatórias: `usuario`, `senha`, `uuid_cofre`
- Exemplo:
```csv
usuario,senha,uuid_cofre
automacao1@d4sign.com.br,d4sign123,07a91406-bc0e-11f0-96ca-0ac5b07a817f
automacao2@d4sign.com.br,d4sign123,07a91406-bc0e-11f0-96ca-0ac5b07a817f
```

**Quantidade de Usuários**: Quantos usuários do CSV serão testados (sequencialmente).

**Upload Arquivo de Teste**: Arquivo que será enviado no teste de upload (PDF, DOC, etc).

Clique em **"Salvar Configuração"** ao finalizar.

---

### Aba "Execução"

1. Revise a configuração salva
2. Clique em **"Iniciar Teste"**
3. Acompanhe os logs em tempo real via WebSocket
4. Clique em **"Parar Teste"** para interromper (se necessário)

O teste executa o fluxo completo: **Login → Upload → Logout** para cada usuário.

Os usuários são testados **sequencialmente** (um após o outro) pelos Virtual Users (VUs).

---

### Aba "Resultados"

Visualize as métricas do teste em tempo real no Grafana.

**Métricas Disponíveis:**
- **VUs Ativos**: Quantidade de usuários simultâneos
- **Request Rate**: Requisições por segundo
- **Response Time**: P50, P95, P99
- **Error Rate**: Percentual de erros
- **Checks Pass Rate**: Percentual de validações bem-sucedidas
- **Custom Metrics**: Duração de Login, Upload e Logout

**Dashboard K6**: http://localhost:3000/d/k6-dashboard

---

## Comandos Úteis

### Parar Containers

```bash
docker-compose down
```

### Ver Logs

```bash
# Logs do dashboard
docker-compose logs -f app

# Logs do Grafana
docker-compose logs -f grafana

# Logs do InfluxDB
docker-compose logs -f influxdb
```

### Reiniciar Containers

```bash
docker-compose restart
```

### Limpar Tudo (incluindo dados)

```bash
docker-compose down -v
```

---

## Estrutura de Arquivos

```
k6/
├── config.js                         # Configurações gerais (ambiente, URLs)
├── main.js                           # Script principal do K6
├── login.js                          # Lógica de login
├── logout.js                         # Lógica de logout
├── upload.js                         # Lógica de upload
├── pegarToken.js                     # Extração de token CSRF
├── options.js                        # Gerado automaticamente pelo dashboard
├── usuarios-data.js                  # Gerado automaticamente do CSV
├── arquivo-teste-data.js             # Gerado automaticamente do upload
├── server.js                         # Backend Node.js/Express
├── logger.js                         # Configuração de logs (Winston)
├── package.json                      # Dependências Node.js
├── docker-compose.yml                # Desenvolvimento
├── docker-compose.prod.yml           # Produção
├── Dockerfile                        # Multi-stage build
├── grafana-provisioning-datasources.yml  # Datasource InfluxDB
├── grafana-dashboards/
│   ├── k6-dashboard.json            # Dashboard K6 pré-configurado
│   └── dashboards.yml               # Provisioning de dashboards
├── public/
│   ├── index.html                   # Interface web
│   ├── styles.css                   # Estilos
│   └── app.js                       # JavaScript do frontend
├── uploads/                          # CSVs e arquivos enviados
├── logs/                             # Logs do servidor (auto-gerados)
└── README.md
```

---

## Troubleshooting

### Dashboard não abre

```bash
# Verificar se os containers estão rodando
docker-compose ps

# Ver logs do app
docker-compose logs --tail=50 app
```

### Grafana não carrega

```bash
# Reiniciar Grafana
docker-compose restart grafana

# Ver logs
docker-compose logs --tail=50 grafana
```

### InfluxDB sem dados

```bash
# Verificar se o InfluxDB está saudável
docker-compose ps influxdb

# Executar um novo teste (dados aparecem apenas durante/após testes)
```

### CSV com erro

Verifique se o CSV tem:
- Codificação UTF-8
- Vírgula como separador
- Header: `usuario,senha,uuid_cofre`
- Pelo menos 1 linha de dados

---

## Configuração de Ambiente

Edite `config.js` para alterar o ambiente de teste:

```javascript
const ambiente = 'hotfix'; // Altere para: stage, prod, etc
export const urlbase = `https://${ambiente}.d4sign.com.br`;
```

---

**Pronto! Acesse http://localhost:4000 e comece a testar.**
