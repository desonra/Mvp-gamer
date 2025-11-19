# Backend API - Man's Health

API REST desenvolvida com Node.js, Express e PostgreSQL.

## Instalação

```bash
cd backend
npm install
```

## Configuração

1. Crie o banco de dados PostgreSQL:
```sql
CREATE DATABASE mans_health_db;
```

2. Crie o arquivo `.env` na pasta backend:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mans_health_db
DB_USER=postgres
DB_PASSWORD=sua_senha
JWT_SECRET=seu_secret_seguro
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

## Execução

```bash
npm start       # Produção
npm run dev     # Desenvolvimento
```

## Tecnologias

- Express.js
- Sequelize ORM
- PostgreSQL
- JWT Authentication
- Bcrypt
