# sqlite-admin-lite

🗄️ **Interface web para administrar bancos SQLite rodando 100% no navegador via WebAssembly.**

## 📋 Descrição

SQLite Admin Lite é uma aplicação web construída com Astro e SolidJS que permite administrar bancos de dados SQLite diretamente no navegador, sem necessidade de backend. Usa sql.js (SQLite compilado para WebAssembly) para processar tudo client-side.

## 🚀 Características

- ✅ **100% Client-Side**: Roda completamente no navegador via WASM
- ✅ **Zero Backend**: Não precisa de servidor
- ✅ **Visualizar Tabelas**: Lista todas as tabelas do banco
- ✅ **Browse Data**: Navegar pelos dados de cada tabela
- ✅ **Executar SQL**: Console interativo para queries customizadas
- ✅ **Importar DB**: Carregar arquivos .db existentes
- ✅ **Exportar DB**: Baixar banco de dados como arquivo
- ✅ **Database de Exemplo**: Vem com dados de exemplo pré-carregados
- ✅ **Interface Responsiva**: Funciona bem em desktop e mobile
- ✅ **Sem Dados no Servidor**: Tudo fica na memória do navegador

## 🛠️ Stack

- **Framework**: Astro 5
- **UI Library**: SolidJS
- **SQLite WASM**: sql.js
- **Build Tool**: Vite (via Astro)
- **Package Manager**: pnpm
- **Deploy**: Nginx (via Docker)

## 📦 Instalação

### Com Make

```bash
make install
```

### Sem Make

```bash
pnpm install
```

## 🎯 Uso

### Desenvolvimento

```bash
make dev
# ou
pnpm run dev
```

Acesse: `http://localhost:4321`

### Build para Produção

```bash
make build
make preview
# ou
pnpm run build
pnpm run preview
```

### Docker

```bash
# Build da imagem
make docker-build

# Rodar container
docker run -p 8080:80 sqlite-admin-lite

# Acessar
open http://localhost:8080
```

## 🖥️ Interface

### Funcionalidades Principais

#### 1. Gerenciamento de Banco de Dados

- **Exportar DB**: Baixa o banco de dados atual como arquivo .db
- **Importar DB**: Carrega um arquivo .db existente

#### 2. Visualizar Tabelas

- Lista todas as tabelas do banco
- Mostra número de tabelas
- Clique em uma tabela para ver os dados

#### 3. Browse de Dados

- Exibe todos os registros da tabela selecionada
- Mostra número de linhas
- Renderiza em tabela HTML formatada

#### 4. Console SQL

- Editor de texto para escrever queries SQL
- Botão "Executar Query"
- Mostra resultados em tabela
- Suporta qualquer comando SQL válido

## 📸 Exemplos de Uso

### Consultas SQL Comuns

```sql
-- Listar todos os usuários
SELECT * FROM users;

-- Buscar por nome
SELECT * FROM users WHERE name LIKE '%João%';

-- Contar registros
SELECT COUNT(*) as total FROM users;

-- Criar nova tabela
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL
);

-- Inserir dados
INSERT INTO products (name, price) VALUES
  ('Notebook', 2500.00),
  ('Mouse', 50.00),
  ('Teclado', 150.00);

-- Atualizar dados
UPDATE products SET price = 45.00 WHERE id = 2;

-- Deletar dados
DELETE FROM products WHERE id = 3;

-- Join entre tabelas
SELECT u.name, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id;
```

## 🔍 Características Técnicas

### Como Funciona

1. **sql.js carrega via CDN**: SQLite compilado para WASM é carregado de `https://sql.js.org/dist/`
2. **Banco em Memória**: O banco de dados existe apenas na RAM do navegador
3. **Nenhum Upload**: Arquivos importados são lidos localmente via FileReader API
4. **Export = Blob**: Exportar gera um Blob e aciona download

### Banco de Dados de Exemplo

Ao carregar, cria automaticamente:

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email) VALUES
  ('João Silva', 'joao@example.com'),
  ('Maria Santos', 'maria@example.com'),
  ('Pedro Costa', 'pedro@example.com');
```

## 📁 Estrutura do Projeto

```
sqlite-admin-lite/
├── src/
│   ├── pages/
│   │   └── index.astro          # Página principal
│   └── components/
│       └── SQLiteAdmin.tsx      # Componente SolidJS principal
├── public/                      # Arquivos estáticos
├── astro.config.mjs             # Configuração do Astro
├── tsconfig.json
├── package.json
├── Dockerfile
├── nginx.conf
├── Makefile
└── README.md
```

## 🐳 Docker

O Dockerfile usa build multi-stage:

1. **Stage 1 (builder)**: Instala deps e faz build com Astro
2. **Stage 2 (runtime)**: Nginx servindo os arquivos estáticos

```bash
# Build e rodar
docker build -t sqlite-admin-lite .
docker run -p 8080:80 sqlite-admin-lite

# Acessar
curl http://localhost:8080
```

## 📝 Limitações

- **Sem Persistência**: Ao recarregar a página, o banco em memória é perdido (use Export/Import)
- **Tamanho do Arquivo**: Arquivos .db muito grandes (>100MB) podem travar o navegador
- **Sem Multi-User**: Cada usuário tem seu próprio banco isolado
- **Sem WebSQL**: Usa WASM, não a API WebSQL (descontinuada)
- **Read-Only para IndexedDB**: Não persiste automaticamente em IndexedDB (pode ser adicionado)

## 🗺️ Roadmap

- [ ] Persistência automática em IndexedDB
- [ ] Histórico de queries executadas
- [ ] Auto-complete de SQL
- [ ] Syntax highlighting no editor SQL
- [ ] Exportar dados como CSV/JSON
- [ ] Importar CSV para tabela
- [ ] Visualização de schema (ER diagram)
- [ ] Favoritar queries
- [ ] Temas (dark mode)
- [ ] Suporte a múltiplos bancos abertos

## 💡 Casos de Uso

### 1. Explorar Bancos SQLite Locais

```bash
# Abrir arquivo .db do computador
1. Clique em "Importar DB"
2. Selecione seu arquivo .db
3. Explore as tabelas e dados
```

### 2. Testar Queries SQL

Use como playground para testar queries antes de usar em produção.

### 3. Debugar Apps Mobile

Exporte o banco .db do app (iOS/Android) e inspecione no navegador.

### 4. Prototipagem Rápida

Crie schemas e teste dados sem configurar servidor.

### 5. Educação

Ensinar SQL sem precisar instalar nada - só um navegador.

## 🔐 Segurança

- ✅ Tudo roda no cliente - nenhum dado é enviado para servidor
- ✅ Arquivos importados nunca deixam o navegador
- ✅ Não há backend para ser atacado
- ⚠️ Não use para dados sensíveis sem criptografia adicional
- ⚠️ Dados podem ficar no cache do navegador

## 🚀 Deploy

### Netlify

```bash
# Build command
pnpm run build

# Publish directory
dist
```

### Vercel

```bash
# Framework: Astro
# Build command: pnpm run build
# Output directory: dist
```

### GitHub Pages

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - run: pnpm install
      - run: pnpm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## 📄 Licença

MIT License - veja [LICENSE](LICENSE)

## 🤝 Contribuindo

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 🙏 Créditos

- [sql.js](https://github.com/sql-js/sql.js/) - SQLite compilado para WASM
- [Astro](https://astro.build/) - Framework web moderno
- [SolidJS](https://www.solidjs.com/) - UI library reativa

## 💬 FAQ

**P: Os dados ficam salvos após fechar o navegador?**
R: Não, o banco está em memória RAM. Use "Exportar DB" para salvar.

**P: Posso usar com bancos de produção?**
R: Sim, mas tenha cuidado! É recomendado usar cópias, não bancos em uso.

**P: Funciona offline?**
R: Após o primeiro carregamento, sim (se usar Service Worker).

**P: Qual o tamanho máximo de arquivo .db?**
R: Depende da RAM disponível no navegador, mas recomendamos <50MB.

**P: Posso conectar em banco SQLite remoto?**
R: Não diretamente. Você precisa baixar o arquivo .db primeiro.
