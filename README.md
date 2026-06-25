# 🎮 Game Shelf

Aplicação fullstack para gerenciar sua biblioteca pessoal de jogos. Cadastre jogos, organize por status, plataforma e gênero, e acompanhe seu progresso.

Desenvolvido como projeto final da disciplina **C216 — Laboratório de Sistemas Embarcados e de Tempo Real**.

---

## Tecnologias utilizadas

| Camada      | Tecnologia                          |
|-------------|-------------------------------------|
| Backend     | Node.js 20, Express 4               |
| ORM         | Prisma 6 + PostgreSQL 15            |
| Testes      | Jest 29, Supertest 6                |
| Frontend    | HTML5, CSS3, JavaScript puro        |
| Servidor    | Nginx Alpine                        |
| Orquestração| Docker, Docker Compose              |

---

## Funcionalidades

- Cadastrar, editar e excluir jogos
- Organizar jogos por status: **Quero jogar**, **Jogando**, **Zerado**, **Abandonado**
- Associar jogos a plataformas (PC, PS5, Switch, Xbox...)
- Associar múltiplos gêneros a um jogo (RPG, Ação, Puzzle...)
- Filtrar a biblioteca por status, plataforma e gênero
- Registrar nota (1–10) e horas jogadas
- Visualizar detalhes completos de cada jogo

---

## Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose instalados
- Não é necessário ter Node.js, npm ou PostgreSQL instalados localmente

---

## Como executar

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/game-shelf.git
cd game-shelf
```

### 2. Configure as variáveis de ambiente

```bash
cp backend/.env.example .env
```

Edite o `.env` na raiz com os valores desejados:

```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=gameshelf
```

### 3. Suba os containers

```bash
docker compose up -d --build
```

O container do backend aguarda o PostgreSQL estar saudável antes de iniciar (via `healthcheck`), e aplica as migrations automaticamente através do entrypoint antes de subir o servidor.

### 4. Popule o banco com dados de exemplo (opcional)

```bash
docker compose exec app npx prisma db seed
```

O seed insere plataformas (PC, PS5, Switch, Xbox), gêneros (RPG, Action, Puzzle, Platformer, Strategy) e 5 jogos de exemplo com status variados.

### 5. Acesse a aplicação

| Serviço  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:8080        |
| Backend  | http://localhost:3000        |
| Health   | http://localhost:3000/health |

---

## Como executar os testes

Os testes utilizam o mesmo banco de dados configurado no `.env`. Certifique-se de que o PostgreSQL está rodando antes de executar.

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm test
```

Os testes limpam e recriam os dados necessários automaticamente via `beforeAll` e `afterAll`, sem interferir em dados existentes de outras tabelas.

---

## Telas do frontend

### Tela 1 — Biblioteca (`index.html`)
Lista todos os jogos em grid de cards com capa, título, plataforma e badge de status. Permite filtrar por status, plataforma e gênero simultaneamente.

### Tela 2 — Detalhe do jogo (`game.html`)
Exibe todas as informações do jogo: capa, título, status, plataforma, ano, descrição, gêneros associados, nota e horas jogadas. Botões para editar e excluir.

### Tela 3 — Formulário (`form.html`)
Formulário único para cadastrar e editar jogos. Detecta o modo pelo parâmetro `?id=` na URL. Gêneros são selecionados via botões toggle. No modo edição, sincroniza apenas as diferenças de gêneros (adiciona novos, remove desmarcados).

---

## Rotas da API

### `GET /health`
Verifica se o servidor está no ar.

---

### Games — `/games`

| Método | Rota                          | Descrição                     | Status de retorno |
|--------|-------------------------------|-------------------------------|-------------------|
| GET    | /games                        | Lista todos os jogos          | 200               |
| GET    | /games?status=PLAYING         | Filtra por status             | 200               |
| GET    | /games?platformId=1           | Filtra por plataforma         | 200               |
| GET    | /games?genreId=2              | Filtra por gênero             | 200               |
| GET    | /games/:id                    | Busca um jogo por ID          | 200 / 404         |
| POST   | /games                        | Cria um novo jogo             | 201 / 400         |
| PUT    | /games/:id                    | Atualiza um jogo              | 200 / 404         |
| DELETE | /games/:id                    | Remove um jogo                | 204 / 404         |
| POST   | /games/:id/genres             | Adiciona um gênero ao jogo    | 201 / 400         |
| DELETE | /games/:id/genres/:genreId    | Remove um gênero do jogo      | 204               |

**Exemplo — criar jogo:**
```json
POST /games
{
  "title": "Elden Ring",
  "description": "RPG de mundo aberto sombrio.",
  "year": 2022,
  "coverUrl": "https://...",
  "status": "COMPLETED",
  "rating": 10,
  "hoursPlayed": 120,
  "platformId": 1
}
```

---

### Genres — `/genres`

| Método | Rota        | Descrição              | Status de retorno |
|--------|-------------|------------------------|-------------------|
| GET    | /genres     | Lista todos os gêneros | 200               |
| POST   | /genres     | Cria um gênero         | 201 / 400 / 409   |
| DELETE | /genres/:id | Remove um gênero       | 204 / 404         |

---

### Platforms — `/platforms`

| Método | Rota           | Descrição                  | Status de retorno |
|--------|----------------|----------------------------|-------------------|
| GET    | /platforms     | Lista todas as plataformas | 200               |
| POST   | /platforms     | Cria uma plataforma        | 201 / 400 / 409   |
| DELETE | /platforms/:id | Remove uma plataforma      | 204 / 404         |

---

### Status disponíveis para jogos

| Valor          | Descrição   |
|----------------|-------------|
| `WANT_TO_PLAY` | Quero jogar |
| `PLAYING`      | Jogando     |
| `COMPLETED`    | Zerado      |
| `ABANDONED`    | Abandonado  |

---

## Estrutura do banco de dados

```
Platform (1) ──────── (N) Game (N) ──────── (N) Genre
                             │
                         GameGenre
                      (tabela intermediária)
```

### Relações

- **N para 1** — `Game` → `Platform`: cada jogo pertence a uma plataforma. Campo `platformId` em `Game` referencia `Platform.id`.
- **N para M** — `Game` ↔ `Genre`: um jogo pode ter múltiplos gêneros e um gênero pode pertencer a múltiplos jogos. Gerenciada pela tabela `GameGenre` com chave composta `(gameId, genreId)`.

### Tabelas

**`Platform`**
| Campo | Tipo    | Descrição           |
|-------|---------|---------------------|
| id    | Int PK  | Identificador único |
| name  | String  | Nome único          |

**`Game`**
| Campo       | Tipo       | Descrição                        |
|-------------|------------|----------------------------------|
| id          | Int PK     | Identificador único              |
| title       | String     | Título do jogo                   |
| description | String?    | Descrição opcional               |
| year        | Int?       | Ano de lançamento                |
| coverUrl    | String?    | URL da imagem de capa            |
| status      | GameStatus | Status atual (enum)              |
| rating      | Int?       | Nota de 1 a 10                   |
| hoursPlayed | Float?     | Horas jogadas                    |
| platformId  | Int FK     | Referência à plataforma          |
| createdAt   | DateTime   | Data de criação                  |
| updatedAt   | DateTime   | Data da última atualização       |

**`Genre`**
| Campo | Tipo   | Descrição           |
|-------|--------|---------------------|
| id    | Int PK | Identificador único |
| name  | String | Nome único          |

**`GameGenre`** (tabela intermediária N:M)
| Campo   | Tipo   | Descrição           |
|---------|--------|---------------------|
| gameId  | Int FK | Referência ao jogo  |
| genreId | Int FK | Referência ao gênero|

---

## Estrutura do projeto

```
game-shelf/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # modelo de dados
│   │   └── seed.js             # dados de exemplo
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── gamesController.js
│   │   │   ├── genresController.js
│   │   │   └── platformsController.js
│   │   ├── middlewares/
│   │   │   ├── errorHandler.js # trata erros do Prisma e HTTP
│   │   │   └── logger.js       # loga método, rota, status e tempo
│   │   ├── routes/
│   │   │   ├── games.js
│   │   │   ├── genres.js
│   │   │   └── platforms.js
│   │   ├── scripts/
│   │   │   └── docker-entrypoint.sh
│   │   └── app.js              # setup Express
│   ├── tests/
│   │   ├── games.test.js
│   │   └── genres.test.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── jest.config.js
│   └── package.json
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── api.js              # fetch centralizado
│   ├── index.html              # tela 1 — biblioteca
│   ├── game.html               # tela 2 — detalhe
│   └── form.html               # tela 3 — cadastro/edição
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Logs

O middleware `logger.js` registra todas as requisições com método, rota, status HTTP e tempo de resposta. Os logs são coloridos por status code e visíveis em tempo real via:

```bash
docker compose logs -f app
```

Exemplo de saída:
```
[201] POST /games — 42ms
[200] GET /games?status=PLAYING — 18ms
[404] GET /games/999 — 5ms
```

---

## Decisões técnicas

**Por que HTML puro no frontend?**  
Foco em demonstrar a integração com a API REST sem overhead de framework. O `api.js` centraliza todos os `fetch`, mantendo as telas limpas e sem repetição de código.

**Por que Prisma ORM?**  
Migrations versionadas, tipagem automática e queries legíveis. O `migrate deploy` no entrypoint garante que o banco está sempre sincronizado com o schema ao subir o container.

**Por que a tabela `GameGenre` é explícita?**  
A relação N:M explícita aparece com nome legível no banco, satisfaz o requisito do enunciado e permite inspecionar diretamente no banco durante a demonstração. Também permite adicionar campos futuros à relação sem reestruturar o schema.

**Por que `nginx:alpine` no frontend?**  
Serve os arquivos estáticos sem necessidade de Dockerfile ou build step adicional. A imagem tem menos de 10MB e é suficiente para o projeto.

**Por que `condition: service_healthy` no `depends_on`?**  
Garante que o backend só inicia após o PostgreSQL estar pronto para aceitar conexões, evitando falhas de conexão na inicialização dos containers.

**Por que `--runInBand` nos testes?**  
Força o Jest a rodar os arquivos de teste em série, evitando condições de corrida no banco de dados quando múltiplas suites rodam em paralelo.