import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { contaApi, sessaoCliente, type ClientePerfil } from '../lib/conta'

interface ContaValor {
  cliente: ClientePerfil | null
  entrar: (email: string, password: string) => Promise<void>
  registar: (dados: { nome: string; email: string; telefone: string; documento?: string | null; password: string }) => Promise<void>
  actualizar: (cliente: ClientePerfil) => void
  sair: () => void
}

const Contexto = createContext<ContaValor>({
  cliente: null, entrar: async () => undefined, registar: async () => undefined, actualizar: () => undefined, sair: () => undefined,
})

/** Sessão do cliente no site (separada da sessão da equipa). */
export function ContaProvider({ children }: { children: ReactNode }) {
  const [cliente, setCliente] = useState<ClientePerfil | null>(() => (sessaoCliente.token() ? sessaoCliente.cliente() : null))

  // confirma a sessão guardada (pode ter expirado ou o acesso pode ter sido retirado)
  useEffect(() => {
    if (!sessaoCliente.token()) return
    contaApi.eu().then((c) => { sessaoCliente.guardar(sessaoCliente.token(), c); setCliente(c) })
      .catch(() => { sessaoCliente.guardar(null, null); setCliente(null) })
  }, [])

  const entrar = useCallback(async (email: string, password: string) => {
    const s = await contaApi.entrar(email, password)
    sessaoCliente.guardar(s.access_token, s.cliente)
    setCliente(s.cliente)
  }, [])

  const registar = useCallback(async (dados: Parameters<ContaValor['registar']>[0]) => {
    const s = await contaApi.registar(dados)
    sessaoCliente.guardar(s.access_token, s.cliente)
    setCliente(s.cliente)
  }, [])

  const actualizar = useCallback((c: ClientePerfil) => {
    sessaoCliente.guardar(sessaoCliente.token(), c)
    setCliente(c)
  }, [])

  const sair = useCallback(() => {
    sessaoCliente.guardar(null, null)
    setCliente(null)
  }, [])

  return <Contexto.Provider value={{ cliente, entrar, registar, actualizar, sair }}>{children}</Contexto.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConta = () => useContext(Contexto)
