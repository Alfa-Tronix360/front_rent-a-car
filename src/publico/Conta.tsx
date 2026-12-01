/** Área do cliente: entrar, criar conta e acompanhar propostas, compras e pedidos. */
import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CarFront, FileText, KeyRound, LogOut, MessageSquare, ShoppingBag, UserRound } from 'lucide-react'
import { useConta } from './ContaContext'
import { botaoContorno, botaoPub, campoPub, sobretitulo } from './componentes'
import { contaApi, type CompraDaConta, type PedidoDaConta, type PropostaDaConta } from '../lib/conta'
import { reduzida } from '../lib/cloudinary'
import { fmtData, fmtKz } from '../lib/format'

function Campo({ rotulo, children, largo, ajuda }: { rotulo: string; children: (id: string) => ReactNode; largo?: boolean; ajuda?: string }) {
  const id = useId()
  return (
    <div className={largo ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-tinta/50">{rotulo}</label>
      {children(id)}
      {ajuda && <p className="mt-1 text-xs text-tinta/40">{ajuda}</p>}
    </div>
  )
}

/** Entrar / Criar conta: o mesmo palco de estúdio com o Jetour da entrada da equipa (/login), com textos do cliente. */
function Moldura({ titulo, sobre, texto, children }: { titulo: string; sobre: string; texto?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      {/* nada aqui cria grupo de empilhamento, para o «multiply» fundir o fundo branco da imagem */}
      <section className="palco-exterior relative isolate hidden overflow-hidden lg:block" aria-hidden="true">
        <p className="pointer-events-none absolute -left-[2vw] bottom-[4%] select-none font-display text-[13vw] font-bold uppercase leading-none tracking-tighter text-tinta/[0.04]">
          Jetour
        </p>
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 45% 50% at 50% 62%, rgb(224 38 47 / 0.22), transparent 70%)' }} />
        <div className="linha-luz absolute inset-x-0 top-0" />
        <div className="foco-estudio pointer-events-none absolute -inset-x-[10%] top-[18%] -bottom-[10%]" />
        <div className="pointer-events-none absolute bottom-[14%] left-1/2 aspect-square w-[78%] origin-bottom"
          style={{ transform: 'translateX(-50%) perspective(900px) rotateX(78deg)' }}>
          <div className="plataforma plataforma-gira absolute inset-0" />
        </div>
        <div className="pedestal pointer-events-none absolute inset-x-[16%] bottom-[16%] h-16" />
        <img src="/showroom/hero-jetour-vermelho.webp" alt="" draggable={false}
          className="imagem-estudio balanco absolute left-[6%] top-[40%] h-[48%] w-[88%] object-contain"
          style={{ transform: 'perspective(1400px) rotateY(var(--balanco))' }} />
        <div className="banner-entrada relative px-12 pt-14 xl:px-16">
          <p className={sobretitulo}>Área do cliente</p>
          <h2 className="mt-4 max-w-xl font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight text-tinta xl:text-6xl">
            A sua próxima viatura, acompanhada de perto.
          </h2>
          <div className="mt-6 flex max-w-xl flex-wrap gap-2">
            {['Propostas', 'Compras', 'Pedidos ao stand', 'Os seus dados'].map((item) => (
              <span key={item} className="vidro rounded-full px-4 py-1.5 text-xs font-medium text-tinta/75">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="palco-exterior absolute inset-0 -z-10 lg:hidden" />
        <div className="w-full max-w-md">
          <p className={sobretitulo}>{sobre}</p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-tinta">{titulo}</h1>
          <span className="mt-4 block h-0.5 w-12 bg-acento" />
          {texto && <p className="mt-4 text-sm text-tinta/55">{texto}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  )
}

function Erro({ texto }: { texto: string }) {
  return texto ? <p role="alert" className="mt-4 rounded-lg border border-acento/30 bg-acento/10 px-3.5 py-2.5 text-sm text-acento-claro">{texto}</p> : null
}

// ---------------------------------------------------------------- entrar
export function EntrarConta() {
  const { cliente, entrar } = useConta()
  const navegar = useNavigate()
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/conta'
  const [f, setF] = useState({ email: '', password: '' })
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)

  if (cliente) return <Navigate to={destino} replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (aEnviar) return
    setErro('')
    setAEnviar(true)
    try {
      await entrar(f.email.trim(), f.password)
      navegar(destino, { replace: true })
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível entrar.')
    } finally {
      setAEnviar(false)
    }
  }

  return (
    <Moldura sobre="Bem-vindo" titulo="Entrar" texto="Entre na sua conta para acompanhar propostas, compras e pedidos.">
      <form onSubmit={enviar} className="grid gap-4">
        <Campo rotulo="E-mail">{(id) =>
          <input id={id} type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={campoPub} />}
        </Campo>
        <Campo rotulo="Senha">{(id) =>
          <input id={id} type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={campoPub} />}
        </Campo>
        <Erro texto={erro} />
        <button type="submit" disabled={aEnviar} className={`${botaoPub} mt-2 w-full`}>{aEnviar ? 'A entrar...' : 'Entrar'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-tinta/55">
        Ainda não tem conta? <Link to="/conta/registar" className="font-semibold text-acento-claro hover:underline">Criar conta</Link>
      </p>
    </Moldura>
  )
}

// ---------------------------------------------------------------- registar
export function RegistarConta() {
  const { cliente, registar } = useConta()
  const navegar = useNavigate()
  const [f, setF] = useState({ nome: '', email: '', telefone: '', documento: '', password: '', confirmar: '' })
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)

  if (cliente) return <Navigate to="/conta" replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (aEnviar) return
    setErro('')
    if (f.password.length < 8) return setErro('A senha tem de ter pelo menos 8 caracteres.')
    if (f.password !== f.confirmar) return setErro('As senhas não coincidem.')
    setAEnviar(true)
    try {
      await registar({ nome: f.nome.trim(), email: f.email.trim(), telefone: f.telefone.trim(),
        documento: f.documento.trim() || null, password: f.password })
      navegar('/conta', { replace: true })
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível criar a conta.')
    } finally {
      setAEnviar(false)
    }
  }

  const mudar = (campo: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [campo]: e.target.value })
  return (
    <Moldura sobre="Novo cliente" titulo="Criar conta" texto="Com uma conta acompanha as suas propostas, compras e pedidos, e não precisa de repetir os seus contactos.">
      <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nome completo *" largo>{(id) =>
          <input id={id} required minLength={2} autoComplete="name" value={f.nome} onChange={mudar('nome')} className={campoPub} />}
        </Campo>
        <Campo rotulo="E-mail *">{(id) =>
          <input id={id} type="email" required autoComplete="email" value={f.email} onChange={mudar('email')} className={campoPub} />}
        </Campo>
        <Campo rotulo="Telefone *">{(id) =>
          <input id={id} required inputMode="tel" autoComplete="tel" placeholder="+244 9XX XXX XXX" value={f.telefone} onChange={mudar('telefone')} className={campoPub} />}
        </Campo>
        <Campo rotulo="BI / NIF" largo ajuda="Opcional. Ajuda a preparar a proposta e o recibo.">{(id) =>
          <input id={id} value={f.documento} onChange={mudar('documento')} className={campoPub} />}
        </Campo>
        <Campo rotulo="Senha *" ajuda="Pelo menos 8 caracteres.">{(id) =>
          <input id={id} type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={mudar('password')} className={campoPub} />}
        </Campo>
        <Campo rotulo="Confirmar senha *">{(id) =>
          <input id={id} type="password" required autoComplete="new-password" value={f.confirmar} onChange={mudar('confirmar')} className={campoPub} />}
        </Campo>
        <div className="sm:col-span-2">
          <Erro texto={erro} />
          <button type="submit" disabled={aEnviar} className={`${botaoPub} mt-2 w-full`}>{aEnviar ? 'A criar...' : 'Criar conta'}</button>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-tinta/55">
        Já tem conta? <Link to="/conta/entrar" className="font-semibold text-acento-claro hover:underline">Entrar</Link>
      </p>
    </Moldura>
  )
}

// ---------------------------------------------------------------- área do cliente
const TIPOS_PEDIDO: Record<string, string> = {
  contacto: 'Contacto', viatura: 'Interesse numa viatura', compramos: 'Venda do meu carro', intermediacao: 'Intermediação',
}
const COR_ESTADO: Record<string, string> = {
  Pendente: 'text-amber-500 bg-amber-400/15', Aceite: 'text-emerald-500 bg-emerald-400/15',
  Recusada: 'text-acento-claro bg-acento/10', Convertida: 'text-sky-500 bg-sky-400/15',
}

function Viatura({ v }: { v?: { marca: string; modelo: string; ano?: number | null; foto?: string | null } | null }) {
  if (!v) return <span className="text-tinta/45">—</span>
  return (
    <span className="flex items-center gap-3">
      {v.foto ? <img src={reduzida(v.foto, 160)} alt="" className="h-10 w-14 rounded-md object-cover" />
        : <span className="flex h-10 w-14 items-center justify-center rounded-md bg-tinta/5"><CarFront className="h-4 w-4 text-tinta/40" /></span>}
      <span className="font-semibold text-tinta">{v.marca} {v.modelo}{v.ano ? ` · ${v.ano}` : ''}</span>
    </span>
  )
}

function Bloco({ titulo, icone: I, vazio, children, n }: { titulo: string; icone: typeof FileText; vazio: string; children: ReactNode; n: number }) {
  return (
    <div className="rounded-2xl border border-tinta/[0.07] bg-base-900 p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-tinta">
        <I className="h-5 w-5 text-acento-claro" /> {titulo}
      </h2>
      <div className="mt-4">{n === 0 ? <p className="text-sm text-tinta/45">{vazio}</p> : children}</div>
    </div>
  )
}

export function AreaCliente() {
  const { cliente, actualizar, sair } = useConta()
  const navegar = useNavigate()
  const [propostas, setPropostas] = useState<PropostaDaConta[]>([])
  const [compras, setCompras] = useState<CompraDaConta[]>([])
  const [pedidos, setPedidos] = useState<PedidoDaConta[]>([])
  const [dados, setDados] = useState({ nome: '', telefone: '', documento: '', endereco: '' })
  const [senha, setSenha] = useState({ actual: '', nova: '' })
  const [aviso, setAviso] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!cliente) return
    setDados({ nome: cliente.nome, telefone: cliente.telefone ?? '', documento: cliente.documento ?? '', endereco: cliente.endereco ?? '' })
    contaApi.propostas().then(setPropostas).catch(() => undefined)
    contaApi.compras().then(setCompras).catch(() => undefined)
    contaApi.pedidos().then(setPedidos).catch(() => undefined)
  }, [cliente])

  if (!cliente) return <Navigate to="/conta/entrar" replace state={{ de: '/conta' }} />

  async function gravarDados(e: FormEvent) {
    e.preventDefault()
    setErro(''); setAviso('')
    try {
      actualizar(await contaApi.alterar({ nome: dados.nome.trim(), telefone: dados.telefone.trim() || null,
        documento: dados.documento.trim() || null, endereco: dados.endereco.trim() || null }))
      setAviso('Dados actualizados.')
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível gravar.')
    }
  }

  async function gravarSenha(e: FormEvent) {
    e.preventDefault()
    setErro(''); setAviso('')
    try {
      await contaApi.mudarSenha(senha.actual, senha.nova)
      setSenha({ actual: '', nova: '' })
      setAviso('Senha alterada.')
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível mudar a senha.')
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 lg:px-8 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={sobretitulo}>Área do cliente</p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-none tracking-tight text-tinta">Olá, {cliente.nome.split(' ')[0]}</h1>
          <span className="mt-5 block h-0.5 w-14 bg-acento" />
        </div>
        <div className="flex gap-2">
          <Link to="/viaturas" className={botaoContorno}><CarFront className="h-4 w-4" /> Ver viaturas</Link>
          <button type="button" onClick={() => { sair(); navegar('/') }} className={botaoContorno}><LogOut className="h-4 w-4" /> Sair</button>
        </div>
      </div>

      {(aviso || erro) && (
        <p role="status" className={`mt-6 rounded-lg px-3.5 py-2.5 text-sm ${erro ? 'border border-acento/30 bg-acento/10 text-acento-claro' : 'border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300'}`}>
          {erro || aviso}
        </p>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Bloco titulo="As minhas propostas" icone={FileText} n={propostas.length}
          vazio="Ainda não tem propostas. Escolha uma viatura no showroom e peça uma proposta.">
          <ul className="divide-y divide-tinta/[0.06]">
            {propostas.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Viatura v={p.viatura} />
                <span className="text-right text-sm">
                  <span className="block font-semibold text-tinta">{fmtKz(p.valor_proposto)}</span>
                  <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${COR_ESTADO[p.estado] ?? 'bg-tinta/5 text-tinta/60'}`}>{p.estado}</span>
                </span>
              </li>
            ))}
          </ul>
        </Bloco>

        <Bloco titulo="As minhas compras" icone={ShoppingBag} n={compras.length} vazio="Ainda não comprou nenhuma viatura connosco.">
          <ul className="divide-y divide-tinta/[0.06]">
            {compras.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Viatura v={c.viatura} />
                <span className="text-right text-sm">
                  <span className="block font-semibold text-tinta">{fmtKz(c.preco)}</span>
                  <span className="text-tinta/45">{c.numero ?? ''} · {fmtData(c.data)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Bloco>

        <Bloco titulo="Os meus pedidos" icone={MessageSquare} n={pedidos.length}
          vazio="Os pedidos que enviar pelo site com a sessão iniciada aparecem aqui.">
          <ul className="divide-y divide-tinta/[0.06]">
            {pedidos.map((p) => (
              <li key={p.id} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-tinta">{TIPOS_PEDIDO[p.tipo] ?? p.tipo}{p.viatura ? ` · ${p.viatura.marca} ${p.viatura.modelo}` : ''}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.respondido ? 'bg-emerald-400/15 text-emerald-500' : 'bg-amber-400/15 text-amber-500'}`}>
                    {p.respondido ? 'Respondido' : 'Em análise'}
                  </span>
                </div>
                {p.mensagem && <p className="mt-1 text-tinta/55">{p.mensagem}</p>}
                <p className="mt-1 text-xs text-tinta/40">{fmtData(p.data)}</p>
              </li>
            ))}
          </ul>
        </Bloco>

        <div className="grid gap-6">
          <form onSubmit={gravarDados} className="rounded-2xl border border-tinta/[0.07] bg-base-900 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-tinta">
              <UserRound className="h-5 w-5 text-acento-claro" /> Os meus dados
            </h2>
            <p className="mt-1 text-xs text-tinta/45">E-mail da conta: {cliente.email}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Nome" largo>{(id) => <input id={id} required minLength={2} value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className={campoPub} />}</Campo>
              <Campo rotulo="Telefone">{(id) => <input id={id} value={dados.telefone} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} className={campoPub} />}</Campo>
              <Campo rotulo="BI / NIF">{(id) => <input id={id} value={dados.documento} onChange={(e) => setDados({ ...dados, documento: e.target.value })} className={campoPub} />}</Campo>
              <Campo rotulo="Morada" largo>{(id) => <input id={id} value={dados.endereco} onChange={(e) => setDados({ ...dados, endereco: e.target.value })} className={campoPub} />}</Campo>
            </div>
            <button type="submit" className={`${botaoPub} mt-5`}>Guardar dados</button>
          </form>

          <form onSubmit={gravarSenha} className="rounded-2xl border border-tinta/[0.07] bg-base-900 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-tinta">
              <KeyRound className="h-5 w-5 text-acento-claro" /> Mudar senha
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Senha actual">{(id) => <input id={id} type="password" required autoComplete="current-password" value={senha.actual} onChange={(e) => setSenha({ ...senha, actual: e.target.value })} className={campoPub} />}</Campo>
              <Campo rotulo="Nova senha" ajuda="Pelo menos 8 caracteres.">{(id) => <input id={id} type="password" required minLength={8} autoComplete="new-password" value={senha.nova} onChange={(e) => setSenha({ ...senha, nova: e.target.value })} className={campoPub} />}</Campo>
            </div>
            <button type="submit" className={`${botaoContorno} mt-5`}>Mudar senha</button>
          </form>
        </div>
      </div>
    </section>
  )
}
