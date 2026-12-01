/**
 * Área do cliente no site: sessão própria, separada da sessão da equipa (outra chave no armazenamento e outro token).
 */
const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '/api')

const TOKEN_KEY = 'stand_cliente_token'
const CLIENTE_KEY = 'stand_cliente'

export interface ClientePerfil {
  id: string
  nome: string
  email?: string | null
  telefone?: string | null
  documento?: string | null
  endereco?: string | null
  data_criacao?: string | null
}

export interface ViaturaDaConta {
  id: string
  marca: string
  modelo: string
  ano?: number | null
  cor?: string | null
  foto?: string | null
}

export interface PropostaDaConta {
  id: string
  numero?: string | null
  estado: string
  valor_proposto: number
  forma_pagamento?: string | null
  data?: string | null
  viatura?: ViaturaDaConta | null
}

export interface CompraDaConta {
  id: string
  numero?: string | null
  preco: number
  forma_pagamento: string
  data?: string | null
  viatura?: ViaturaDaConta | null
}

export interface PedidoDaConta {
  id: string
  tipo: string
  mensagem?: string | null
  dados_viatura?: string | null
  respondido: boolean
  data?: string | null
  viatura?: ViaturaDaConta | null
}

interface Sessao {
  access_token: string
  cliente: ClientePerfil
}

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave)
  } catch {
    return null
  }
}

function guardar(chave: string, valor: string | null) {
  try {
    if (valor) localStorage.setItem(chave, valor)
    else localStorage.removeItem(chave)
  } catch {
    /* armazenamento indisponível */
  }
}

export const sessaoCliente = {
  token: () => ler(TOKEN_KEY),
  cliente: (): ClientePerfil | null => {
    const bruto = ler(CLIENTE_KEY)
    if (!bruto) return null
    try {
      return JSON.parse(bruto) as ClientePerfil
    } catch {
      return null
    }
  },
  guardar: (token: string | null, cliente: ClientePerfil | null) => {
    guardar(TOKEN_KEY, token)
    guardar(CLIENTE_KEY, cliente ? JSON.stringify(cliente) : null)
  },
}

/** Mensagem legível a partir do «detail» da API (texto ou lista de erros de validação). */
function mensagemDe(dados: unknown): string {
  if (dados && typeof dados === 'object' && 'detail' in dados) {
    const detalhe = (dados as { detail: unknown }).detail
    if (typeof detalhe === 'string') return detalhe
    if (Array.isArray(detalhe)) {
      const campos: Record<string, string> = {
        password: 'Senha', nova_senha: 'Nova senha', email: 'E-mail', nome: 'Nome', telefone: 'Telefone',
      }
      return detalhe.map((e: { loc?: unknown[]; msg?: string }) => {
        const campo = String((e.loc ?? []).slice(-1)[0] ?? '')
        const msg = (e.msg ?? '').includes('at least 8') ? 'tem de ter pelo menos 8 caracteres'
          : (e.msg ?? '').includes('valid email') ? 'não é um e-mail válido'
            : (e.msg ?? '').includes('at least') ? 'é demasiado curto' : 'é inválido'
        return `${campos[campo] ?? campo}: ${msg}.`
      }).join(' ')
    }
  }
  return 'Ocorreu um erro. Tente novamente.'
}

export async function pedidoConta<T>(caminho: string, metodo = 'GET', corpo?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (corpo !== undefined) headers['Content-Type'] = 'application/json'
  const token = sessaoCliente.token()
  if (token) headers.Authorization = `Bearer ${token}`
  const resposta = await fetch(`${API_URL}${caminho}`, {
    method: metodo, headers, body: corpo === undefined ? undefined : JSON.stringify(corpo),
  })
  const texto = await resposta.text()
  let dados: unknown = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = texto
  }
  if (!resposta.ok) {
    if (resposta.status === 401 && caminho.startsWith('/conta/eu')) sessaoCliente.guardar(null, null)
    throw new Error(mensagemDe(dados))
  }
  return dados as T
}

export const contaApi = {
  registar: (dados: { nome: string; email: string; telefone: string; documento?: string | null; password: string }) =>
    pedidoConta<Sessao>('/conta/registar', 'POST', dados),
  entrar: (email: string, password: string) => pedidoConta<Sessao>('/conta/entrar', 'POST', { email, password }),
  eu: () => pedidoConta<ClientePerfil>('/conta/eu'),
  alterar: (dados: { nome: string; telefone?: string | null; documento?: string | null; endereco?: string | null }) =>
    pedidoConta<ClientePerfil>('/conta/eu', 'PUT', dados),
  mudarSenha: (senha_actual: string, nova_senha: string) =>
    pedidoConta<{ ok: boolean }>('/conta/eu/senha', 'PUT', { senha_actual, nova_senha }),
  propostas: () => pedidoConta<PropostaDaConta[]>('/conta/eu/propostas'),
  compras: () => pedidoConta<CompraDaConta[]>('/conta/eu/compras'),
  pedidos: () => pedidoConta<PedidoDaConta[]>('/conta/eu/pedidos'),
  /** Pedido de contacto enviado com a sessão do cliente (fica na sua área). */
  contacto: (dados: Record<string, unknown>) =>
    pedidoConta<{ ok: boolean; mensagem: string }>('/publico/contacto', 'POST', dados),
}
