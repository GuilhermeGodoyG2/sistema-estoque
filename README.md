# Sistema de Gestão de Estoque 📦

Um sistema completo de gestão de estoque desenvolvido com FastAPI (backend) e React (frontend), utilizando MongoDB como banco de dados.

## 🚀 Funcionalidades

- **Gestão de Produtos**: CRUD completo de produtos com validação
- **Controle de Vendas**: Registro de vendas com atualização automática de estoque
- **Dashboard**: Visão geral com métricas importantes
- **Alertas de Estoque**: Notificação de produtos com baixo estoque
- **Interface Responsiva**: Design moderno e intuitivo

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI**: Framework web assíncrono para Python
- **MongoDB**: Banco de dados NoSQL
- **Motor**: Driver assíncrono para MongoDB
- **Pydantic**: Validação de dados e serialização
- **Uvicorn**: Servidor ASGI

### Frontend
- **React 19**: Biblioteca JavaScript para interfaces
- **Tailwind CSS**: Framework CSS utilitário
- **shadcn/ui**: Componentes UI acessíveis
- **Axios**: Cliente HTTP
- **React Router**: Roteamento de páginas

## 📋 Pré-requisitos

- Python 3.8+
- Node.js 16+
- MongoDB (local ou Atlas)
- Yarn ou npm

## 🔧 Instalação e Configuração

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd sistema-estoque
```

### 2. Backend Setup

```bash
# Entre no diretório do backend
cd backend

# Crie um ambiente virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows

# Instale as dependências
pip install -r requirements.txt

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

### 3. Frontend Setup

```bash
# Entre no diretório do frontend
cd ../frontend

# Instale as dependências
yarn install
# ou
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

### 4. MongoDB

Certifique-se de que o MongoDB está rodando localmente ou configure a conexão com MongoDB Atlas no arquivo `backend/.env`.

## 🚀 Executando o Projeto

### Backend
```bash
cd backend
source venv/bin/activate
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
yarn start
# ou
npm start
```

O frontend estará disponível em `http://localhost:3000` e o backend em `http://localhost:8000`.

## 📚 API Documentation

Quando o backend estiver rodando, acesse a documentação automática em:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## 🗂️ Estrutura do Projeto

```
sistema-estoque/
├── backend/
│   ├── server.py          # Aplicação FastAPI principal
│   ├── requirements.txt   # Dependências Python
│   ├── .env.example       # Exemplo de configuração
│   └── .env              # Configuração local (não versionado)
├── frontend/
│   ├── src/
│   │   ├── App.js        # Componente principal React
│   │   ├── components/   # Componentes UI
│   │   └── ...
│   ├── package.json      # Dependências Node.js
│   ├── .env.example      # Exemplo de configuração
│   └── .env             # Configuração local (não versionado)
├── .gitignore           # Arquivos ignorados pelo Git
└── README.md           # Este arquivo
```

## 🔧 Configuração de Ambiente

### Backend (.env)
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="inventory_db"
CORS_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=http://localhost:8000
WDS_SOCKET_PORT=3000
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

## 📊 Funcionalidades da API

### Produtos
- `GET /api/produtos` - Listar todos os produtos
- `POST /api/produtos` - Criar novo produto
- `GET /api/produtos/{id}` - Buscar produto por ID
- `PUT /api/produtos/{id}` - Atualizar produto
- `DELETE /api/produtos/{id}` - Deletar produto

### Vendas
- `GET /api/vendas` - Listar todas as vendas
- `POST /api/vendas` - Registrar nova venda
- `GET /api/vendas/{id}` - Buscar venda por ID

### Dashboard
- `GET /api/dashboard/resumo` - Estatísticas gerais

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para dúvidas ou sugestões, abra uma issue no GitHub.

---

Desenvolvido com ❤️ usando FastAPI e React
