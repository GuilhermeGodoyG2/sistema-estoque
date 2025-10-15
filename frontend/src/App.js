import { useState, useEffect } from 'react';
import '@/App.css';
import axios from 'axios';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState('produtos');
  const [produtos, setProdutos] = useState([]);
  const [vendas, setVendas] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Estados para formulários
  const [showProdutoForm, setShowProdutoForm] = useState(false);
  const [showVendaForm, setShowVendaForm] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  
  const [produtoForm, setProdutoForm] = useState({
    nome: '',
    descricao: '',
    quantidade_disponivel: '',
    preco: ''
  });
  
  const [vendaForm, setVendaForm] = useState({
    produto_id: '',
    quantidade_vendida: ''
  });

  // ==================== CARREGAR DADOS ====================
  
  useEffect(() => {
    carregarDados();
  }, [activeTab]);

  const carregarDados = async () => {
    setLoading(true);
    try {
      if (activeTab === 'produtos') {
        await carregarProdutos();
      } else if (activeTab === 'vendas') {
        await carregarVendas();
        await carregarProdutos(); // Para o select de produtos
      } else if (activeTab === 'dashboard') {
        await carregarResumo();
        await carregarProdutos();
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const carregarProdutos = async () => {
    const response = await axios.get(`${API}/produtos`);
    setProdutos(response.data);
  };

  const carregarVendas = async () => {
    const response = await axios.get(`${API}/vendas`);
    setVendas(response.data);
  };

  const carregarResumo = async () => {
    const response = await axios.get(`${API}/dashboard/resumo`);
    setResumo(response.data);
  };

  // ==================== PRODUTOS ====================

  const handleProdutoSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dados = {
        nome: produtoForm.nome,
        descricao: produtoForm.descricao,
        quantidade_disponivel: parseInt(produtoForm.quantidade_disponivel),
        preco: parseFloat(produtoForm.preco)
      };

      if (editingProduto) {
        await axios.put(`${API}/produtos/${editingProduto.id}`, dados);
        toast.success('Produto atualizado com sucesso!');
      } else {
        await axios.post(`${API}/produtos`, dados);
        toast.success('Produto criado com sucesso!');
      }

      resetProdutoForm();
      await carregarProdutos();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      toast.error(error.response?.data?.detail || 'Erro ao salvar produto');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduto = (produto) => {
    setEditingProduto(produto);
    setProdutoForm({
      nome: produto.nome,
      descricao: produto.descricao,
      quantidade_disponivel: produto.quantidade_disponivel.toString(),
      preco: produto.preco.toString()
    });
    setShowProdutoForm(true);
  };

  const handleDeleteProduto = async (id) => {
    if (!window.confirm('Tem certeza que deseja deletar este produto?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API}/produtos/${id}`);
      toast.success('Produto deletado com sucesso!');
      await carregarProdutos();
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      toast.error(error.response?.data?.detail || 'Erro ao deletar produto');
    } finally {
      setLoading(false);
    }
  };

  const resetProdutoForm = () => {
    setProdutoForm({
      nome: '',
      descricao: '',
      quantidade_disponivel: '',
      preco: ''
    });
    setEditingProduto(null);
    setShowProdutoForm(false);
  };

  // ==================== VENDAS ====================

  const handleVendaSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dados = {
        produto_id: vendaForm.produto_id,
        quantidade_vendida: parseInt(vendaForm.quantidade_vendida)
      };

      await axios.post(`${API}/vendas`, dados);
      toast.success('Venda registrada com sucesso!');
      
      resetVendaForm();
      await carregarVendas();
      await carregarProdutos(); // Atualizar estoque
    } catch (error) {
      console.error('Erro ao registrar venda:', error);
      toast.error(error.response?.data?.detail || 'Erro ao registrar venda');
    } finally {
      setLoading(false);
    }
  };

  const resetVendaForm = () => {
    setVendaForm({
      produto_id: '',
      quantidade_vendida: ''
    });
    setShowVendaForm(false);
  };

  // ==================== RENDERIZAÇÃO ====================

  const formatarData = (dataISO) => {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR') + ' ' + data.toLocaleTimeString('pt-BR');
  };

  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">📦 Sistema de Gestão de Estoque</h1>
          <p className="text-blue-100 mt-1">Controle completo de produtos e vendas</p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex space-x-1">
            <button
              data-testid="tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              data-testid="tab-produtos"
              onClick={() => setActiveTab('produtos')}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'produtos'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              📦 Produtos
            </button>
            <button
              data-testid="tab-vendas"
              onClick={() => setActiveTab('vendas')}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'vendas'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              💰 Vendas
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div data-testid="dashboard-content">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Resumo Geral</h2>
            
            {resumo && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Total de Produtos</p>
                      <p className="text-3xl font-bold text-gray-800 mt-1">{resumo.total_produtos}</p>
                    </div>
                    <div className="bg-blue-100 rounded-full p-3">
                      <span className="text-2xl">📦</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Baixo Estoque</p>
                      <p className="text-3xl font-bold text-orange-600 mt-1">{resumo.produtos_baixo_estoque}</p>
                    </div>
                    <div className="bg-orange-100 rounded-full p-3">
                      <span className="text-2xl">⚠️</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Total de Vendas</p>
                      <p className="text-3xl font-bold text-gray-800 mt-1">{resumo.total_vendas}</p>
                    </div>
                    <div className="bg-green-100 rounded-full p-3">
                      <span className="text-2xl">💰</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Valor Total</p>
                      <p className="text-2xl font-bold text-green-600 mt-1">{formatarMoeda(resumo.valor_total_vendas)}</p>
                    </div>
                    <div className="bg-green-100 rounded-full p-3">
                      <span className="text-2xl">💵</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Produtos com Baixo Estoque */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">⚠️ Produtos com Baixo Estoque</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preço</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {produtos.filter(p => p.quantidade_disponivel < 5).map((produto) => (
                      <tr key={produto.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-800">{produto.nome}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                            {produto.quantidade_disponivel} un.
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-800">{formatarMoeda(produto.preco)}</td>
                      </tr>
                    ))}
                    {produtos.filter(p => p.quantidade_disponivel < 5).length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-4 py-8 text-center text-gray-500">
                          Nenhum produto com estoque baixo
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUTOS TAB */}
        {activeTab === 'produtos' && (
          <div data-testid="produtos-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Gerenciar Produtos</h2>
              <button
                data-testid="btn-novo-produto"
                onClick={() => setShowProdutoForm(!showProdutoForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
              >
                {showProdutoForm ? '✕ Cancelar' : '+ Novo Produto'}
              </button>
            </div>

            {/* Formulário de Produto */}
            {showProdutoForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {editingProduto ? 'Editar Produto' : 'Novo Produto'}
                </h3>
                <form onSubmit={handleProdutoSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nome *</label>
                    <input
                      data-testid="input-produto-nome"
                      type="text"
                      required
                      value={produtoForm.nome}
                      onChange={(e) => setProdutoForm({...produtoForm, nome: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Notebook Dell"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preço (R$) *</label>
                    <input
                      data-testid="input-produto-preco"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={produtoForm.preco}
                      onChange={(e) => setProdutoForm({...produtoForm, preco: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade *</label>
                    <input
                      data-testid="input-produto-quantidade"
                      type="number"
                      min="0"
                      required
                      value={produtoForm.quantidade_disponivel}
                      onChange={(e) => setProdutoForm({...produtoForm, quantidade_disponivel: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Descrição *</label>
                    <textarea
                      data-testid="input-produto-descricao"
                      required
                      value={produtoForm.descricao}
                      onChange={(e) => setProdutoForm({...produtoForm, descricao: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows="3"
                      placeholder="Descrição detalhada do produto"
                    />
                  </div>

                  <div className="md:col-span-2 flex gap-4">
                    <button
                      data-testid="btn-salvar-produto"
                      type="submit"
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Salvando...' : '✓ Salvar'}
                    </button>
                    <button
                      type="button"
                      onClick={resetProdutoForm}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium px-6 py-2 rounded-lg transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Lista de Produtos */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descrição</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preço</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {produtos.map((produto) => (
                      <tr key={produto.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{produto.nome}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{produto.descricao}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            produto.quantidade_disponivel < 5 
                              ? 'bg-orange-100 text-orange-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {produto.quantidade_disponivel} un.
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{formatarMoeda(produto.preco)}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              data-testid={`btn-editar-produto-${produto.id}`}
                              onClick={() => handleEditProduto(produto)}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              ✏️ Editar
                            </button>
                            <button
                              data-testid={`btn-deletar-produto-${produto.id}`}
                              onClick={() => handleDeleteProduto(produto.id)}
                              className="text-red-600 hover:text-red-800 font-medium"
                            >
                              🗑️ Deletar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {produtos.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                          Nenhum produto cadastrado. Clique em "+ Novo Produto" para começar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VENDAS TAB */}
        {activeTab === 'vendas' && (
          <div data-testid="vendas-content">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Registrar Vendas</h2>
              <button
                data-testid="btn-nova-venda"
                onClick={() => setShowVendaForm(!showVendaForm)}
                className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition-colors"
              >
                {showVendaForm ? '✕ Cancelar' : '+ Nova Venda'}
              </button>
            </div>

            {/* Formulário de Venda */}
            {showVendaForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Nova Venda</h3>
                <form onSubmit={handleVendaSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Produto *</label>
                    <select
                      data-testid="select-produto-venda"
                      required
                      value={vendaForm.produto_id}
                      onChange={(e) => setVendaForm({...vendaForm, produto_id: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Selecione um produto</option>
                      {produtos.filter(p => p.quantidade_disponivel > 0).map((produto) => (
                        <option key={produto.id} value={produto.id}>
                          {produto.nome} - {formatarMoeda(produto.preco)} (Estoque: {produto.quantidade_disponivel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade *</label>
                    <input
                      data-testid="input-quantidade-venda"
                      type="number"
                      min="1"
                      required
                      value={vendaForm.quantidade_vendida}
                      onChange={(e) => setVendaForm({...vendaForm, quantidade_vendida: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="1"
                    />
                  </div>

                  <div className="md:col-span-2 flex gap-4">
                    <button
                      data-testid="btn-registrar-venda"
                      type="submit"
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Registrando...' : '✓ Registrar Venda'}
                    </button>
                    <button
                      type="button"
                      onClick={resetVendaForm}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium px-6 py-2 rounded-lg transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Histórico de Vendas */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-800">Histórico de Vendas</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produto</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preço Unit.</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {vendas.sort((a, b) => new Date(b.data_venda) - new Date(a.data_venda)).map((venda) => (
                      <tr key={venda.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-600">{formatarData(venda.data_venda)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{venda.produto_nome}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{venda.quantidade_vendida} un.</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatarMoeda(venda.preco_unitario)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-green-600">{formatarMoeda(venda.valor_total)}</td>
                      </tr>
                    ))}
                    {vendas.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                          Nenhuma venda registrada. Clique em "+ Nova Venda" para começar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="container mx-auto px-4 py-6 text-center">
          <p>© 2025 Sistema de Gestão de Estoque - Infinity School</p>
        </div>
      </footer>
    </div>
  );
}

export default App;