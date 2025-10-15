from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== MODELOS (OOP) ====================

# Modelo: PRODUTO
class Produto(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str = Field(..., min_length=1, max_length=200)
    descricao: str = Field(..., min_length=1, max_length=1000)
    quantidade_disponivel: int = Field(..., ge=0)  # >= 0
    preco: float = Field(..., gt=0)  # > 0
    
    @field_validator('preco')
    @classmethod
    def validar_preco(cls, v):
        if v <= 0:
            raise ValueError('Preço deve ser maior que zero')
        return round(v, 2)
    
    @field_validator('quantidade_disponivel')
    @classmethod
    def validar_quantidade(cls, v):
        if v < 0:
            raise ValueError('Quantidade não pode ser negativa')
        return v


class ProdutoCreate(BaseModel):
    nome: str = Field(..., min_length=1, max_length=200)
    descricao: str = Field(..., min_length=1, max_length=1000)
    quantidade_disponivel: int = Field(..., ge=0)
    preco: float = Field(..., gt=0)
    
    @field_validator('preco')
    @classmethod
    def validar_preco(cls, v):
        if v <= 0:
            raise ValueError('Preço deve ser maior que zero')
        return round(v, 2)
    
    @field_validator('quantidade_disponivel')
    @classmethod
    def validar_quantidade(cls, v):
        if v < 0:
            raise ValueError('Quantidade não pode ser negativa')
        return v


class ProdutoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=200)
    descricao: Optional[str] = Field(None, min_length=1, max_length=1000)
    quantidade_disponivel: Optional[int] = Field(None, ge=0)
    preco: Optional[float] = Field(None, gt=0)
    
    @field_validator('preco')
    @classmethod
    def validar_preco(cls, v):
        if v is not None and v <= 0:
            raise ValueError('Preço deve ser maior que zero')
        return round(v, 2) if v is not None else v
    
    @field_validator('quantidade_disponivel')
    @classmethod
    def validar_quantidade(cls, v):
        if v is not None and v < 0:
            raise ValueError('Quantidade não pode ser negativa')
        return v


# Modelo: VENDA
class Venda(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    produto_id: str
    produto_nome: str  # Armazenar nome para histórico
    quantidade_vendida: int = Field(..., gt=0)  # > 0
    preco_unitario: float = Field(..., gt=0)
    valor_total: float
    data_venda: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    @field_validator('quantidade_vendida')
    @classmethod
    def validar_quantidade(cls, v):
        if v <= 0:
            raise ValueError('Quantidade vendida deve ser maior que zero')
        return v


class VendaCreate(BaseModel):
    produto_id: str
    quantidade_vendida: int = Field(..., gt=0)
    
    @field_validator('quantidade_vendida')
    @classmethod
    def validar_quantidade(cls, v):
        if v <= 0:
            raise ValueError('Quantidade vendida deve ser maior que zero')
        return v


# ==================== ENDPOINTS - PRODUTOS ====================

@api_router.post("/produtos", response_model=Produto)
async def criar_produto(produto_input: ProdutoCreate):
    """Criar um novo produto"""
    produto_obj = Produto(**produto_input.model_dump())
    doc = produto_obj.model_dump()
    
    await db.produtos.insert_one(doc)
    return produto_obj


@api_router.get("/produtos", response_model=List[Produto])
async def listar_produtos():
    """Listar todos os produtos"""
    produtos = await db.produtos.find({}, {"_id": 0}).to_list(1000)
    return produtos


@api_router.get("/produtos/{produto_id}", response_model=Produto)
async def buscar_produto(produto_id: str):
    """Buscar produto por ID"""
    produto = await db.produtos.find_one({"id": produto_id}, {"_id": 0})
    
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    return produto


@api_router.put("/produtos/{produto_id}", response_model=Produto)
async def atualizar_produto(produto_id: str, produto_update: ProdutoUpdate):
    """Atualizar produto"""
    produto_existente = await db.produtos.find_one({"id": produto_id}, {"_id": 0})
    
    if not produto_existente:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    # Atualizar apenas os campos fornecidos
    update_data = {k: v for k, v in produto_update.model_dump().items() if v is not None}
    
    if update_data:
        await db.produtos.update_one(
            {"id": produto_id},
            {"$set": update_data}
        )
    
    # Buscar produto atualizado
    produto_atualizado = await db.produtos.find_one({"id": produto_id}, {"_id": 0})
    return produto_atualizado


@api_router.delete("/produtos/{produto_id}")
async def deletar_produto(produto_id: str):
    """Deletar produto"""
    resultado = await db.produtos.delete_one({"id": produto_id})
    
    if resultado.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    return {"message": "Produto deletado com sucesso"}


# ==================== ENDPOINTS - VENDAS ====================

@api_router.post("/vendas", response_model=Venda)
async def registrar_venda(venda_input: VendaCreate):
    """Registrar uma nova venda"""
    # Buscar produto
    produto = await db.produtos.find_one({"id": venda_input.produto_id}, {"_id": 0})
    
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    # Validar estoque disponível
    if produto['quantidade_disponivel'] < venda_input.quantidade_vendida:
        raise HTTPException(
            status_code=400, 
            detail=f"Estoque insuficiente. Disponível: {produto['quantidade_disponivel']}"
        )
    
    # Calcular valor total
    valor_total = produto['preco'] * venda_input.quantidade_vendida
    
    # Criar venda
    venda_obj = Venda(
        produto_id=venda_input.produto_id,
        produto_nome=produto['nome'],
        quantidade_vendida=venda_input.quantidade_vendida,
        preco_unitario=produto['preco'],
        valor_total=round(valor_total, 2)
    )
    
    doc = venda_obj.model_dump()
    doc['data_venda'] = doc['data_venda'].isoformat()
    
    # Salvar venda
    await db.vendas.insert_one(doc)
    
    # Atualizar estoque do produto
    nova_quantidade = produto['quantidade_disponivel'] - venda_input.quantidade_vendida
    await db.produtos.update_one(
        {"id": venda_input.produto_id},
        {"$set": {"quantidade_disponivel": nova_quantidade}}
    )
    
    return venda_obj


@api_router.get("/vendas", response_model=List[Venda])
async def listar_vendas():
    """Listar todas as vendas"""
    vendas = await db.vendas.find({}, {"_id": 0}).to_list(1000)
    
    # Converter ISO string timestamps back to datetime objects
    for venda in vendas:
        if isinstance(venda['data_venda'], str):
            venda['data_venda'] = datetime.fromisoformat(venda['data_venda'])
    
    return vendas


@api_router.get("/vendas/{venda_id}", response_model=Venda)
async def buscar_venda(venda_id: str):
    """Buscar venda por ID"""
    venda = await db.vendas.find_one({"id": venda_id}, {"_id": 0})
    
    if not venda:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    
    if isinstance(venda['data_venda'], str):
        venda['data_venda'] = datetime.fromisoformat(venda['data_venda'])
    
    return venda


@api_router.get("/dashboard/resumo")
async def dashboard_resumo():
    """Retornar resumo para dashboard"""
    # Contar produtos
    total_produtos = await db.produtos.count_documents({})
    
    # Produtos com baixo estoque (menos de 5 unidades)
    produtos_baixo_estoque = await db.produtos.count_documents({"quantidade_disponivel": {"$lt": 5}})
    
    # Total de vendas
    total_vendas = await db.vendas.count_documents({})
    
    # Valor total de vendas
    vendas_list = await db.vendas.find({}, {"_id": 0, "valor_total": 1}).to_list(1000)
    valor_total_vendas = sum(venda['valor_total'] for venda in vendas_list)
    
    return {
        "total_produtos": total_produtos,
        "produtos_baixo_estoque": produtos_baixo_estoque,
        "total_vendas": total_vendas,
        "valor_total_vendas": round(valor_total_vendas, 2)
    }


# ==================== ENDPOINT RAIZ ====================

@api_router.get("/")
async def root():
    return {"message": "Sistema de Gestão de Estoque - API"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()