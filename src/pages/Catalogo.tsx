import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { acharCategoria, midias, pecas, whatsappUrl } from '../data/site'
import { palavrasRelacionadas } from '../data/relacionadas'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { definirMeta } from '../lib/meta'

/** Minúsculas e sem acento, para "boticario" achar "Boticário". */
function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** Só letras e números, separados por um espaço, com espaço nas pontas. */
function palavras(texto: string) {
  return ` ${normalizar(texto).replace(/[^a-z0-9]+/g, ' ').trim()} `
}

/**
 * Cada termo digitado tem que ser o começo de uma palavra: "zor" acha Zoro,
 * mas "eren" não acha Frieren (e cai no Attack on Titan pelas relacionadas).
 */
const bate = (texto: string, termo: string) => texto.includes(` ${termo}`)

/**
 * O que a busca olha em cada peça: nome, série e quem esculpiu. O nome entra
 * também colado, sem pontuação, para "dva" achar "D.Va".
 */
const indice = new Map(
  pecas.map((p) => [
    p.slug,
    palavras(
      [p.nome, p.nome.replace(/[^\p{L}\p{N}]/gu, ''), ...(p.apelidos ?? []), p.serie, p.escultor, p.estudio]
        .filter(Boolean)
        .join(' '),
    ),
  ]),
)

/** Segunda chance: personagens e nomes ligados à série da peça. */
const indiceRelacionado = new Map(
  pecas.map((p) => [p.slug, palavras([p.serie, ...(palavrasRelacionadas[p.serie] ?? [])].join(' '))]),
)

/**
 * Página do catálogo: /catalogo mostra tudo, /catalogo/<categoria> já abre
 * com o filtro ligado (o `caminho` de cada item de `midias`).
 *
 * Antes o catálogo era uma seção da home, com a lista inteira. Com mais de 60
 * peças ele ganhou página própria, e a home passou a mostrar só as categorias,
 * que levam para cá.
 *
 * As abas de categoria são links, não estado: cada uma tem URL própria, que dá
 * para compartilhar e que o voltar do navegador respeita. A busca soma com a
 * categoria ("Games" + "zelda" mostra só os Links) e continua digitada ao
 * trocar de aba.
 */
export default function Catalogo() {
  const { categoria: caminho } = useParams()
  const categoria = acharCategoria(caminho)
  const [busca, setBusca] = useState('')
  const { state } = useLocation()

  // Chegando de fora (menu, home, outra página) a página abre no topo. Trocar
  // de aba aqui dentro mantém a posição, para a lista não pular.
  const manterScroll = (state as { manterScroll?: boolean } | null)?.manterScroll
  useEffect(() => {
    if (!manterScroll) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [caminho, manterScroll])

  useEffect(() => {
    definirMeta(
      categoria
        ? `${categoria.rotulo} · Catálogo · Narakaito Lab`
        : 'Catálogo · Narakaito Lab · Colecionáveis em Resina Pintados à Mão',
      categoria
        ? `Peças de ${categoria.rotulo.toLowerCase()} para encomendar: ${categoria.blurb} Impressas em resina e pintadas à mão em São Paulo.`
        : 'Todos os personagens que dá para encomendar no Narakaito Lab: anime, games, filmes e quadrinhos, impressos em resina e pintados à mão.',
    )
  }, [categoria])

  // /catalogo/qualquer-coisa que não existe volta para o catálogo inteiro
  if (caminho && !categoria) return <Navigate to="/catalogo" replace />

  // Primeiro procura no nome, série e escultor. Só se nada bater é que entram
  // as palavras relacionadas: buscar "zoro" mostra os Zoros, não o One Piece
  // inteiro; buscar "sasuke", que não tem peça, mostra o Madara, que é de Naruto.
  const termos = palavras(busca).split(' ').filter(Boolean)
  const daCategoria = pecas.filter((p) => !categoria || p.midia === categoria.id)
  const diretas = daCategoria.filter((p) => termos.every((t) => bate(indice.get(p.slug)!, t)))
  const relacionadas =
    diretas.length === 0 && termos.length > 0
      ? daCategoria.filter((p) =>
          termos.every((t) => bate(indice.get(p.slug)!, t) || bate(indiceRelacionado.get(p.slug)!, t)),
        )
      : []
  const visiveis = diretas.length > 0 ? diretas : relacionadas
  const seriesRelacionadas = [...new Set(relacionadas.map((p) => p.serie))]

  const abas = [
    { caminho: '/catalogo', rotulo: 'Todos', total: pecas.length, ativo: !categoria },
    ...midias.map((m) => ({
      caminho: `/catalogo/${m.caminho}`,
      rotulo: m.rotulo,
      total: pecas.filter((p) => p.midia === m.id).length,
      ativo: categoria?.id === m.id,
    })),
  ]

  return (
    <main className="relative bg-ink-950">
      {/* trilha de navegação, igual à da página de peça */}
      <div className="border-b border-ink-800">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-5 py-4 lg:px-8">
          <Link to="/" className="eyebrow text-bone-600 transition-colors hover:text-ember-200">
            Início
          </Link>
          <span aria-hidden className="text-bone-600">/</span>
          {categoria ? (
            <>
              <Link to="/catalogo" className="eyebrow text-bone-600 transition-colors hover:text-ember-200">
                Catálogo
              </Link>
              <span aria-hidden className="text-bone-600">/</span>
              <span className="eyebrow text-bone-300">{categoria.rotulo}</span>
            </>
          ) : (
            <span className="eyebrow text-bone-300">Catálogo</span>
          )}
        </div>
      </div>

      <div aria-hidden className="ember-field pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow text-ember-300">Catálogo</p>
          <h1 className="mt-4 font-display text-3xl text-bone-100 md:text-4xl lg:text-5xl">
            {categoria ? categoria.rotulo : 'Escolha um personagem!'}
          </h1>
          <span aria-hidden className="mt-6 block h-px w-20 bg-ember-500" />
          <p className="mt-6 text-base leading-relaxed text-bone-500">
            {categoria
              ? categoria.blurb
              : 'Tudo que dá para encomendar. As imagens são a arte de divulgação de quem esculpiu cada modelo — a sua peça é impressa e pintada aqui no lab.'}
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Categorias do catálogo" className="flex flex-wrap gap-2">
            {abas.map((a) => (
              <Link
                key={a.caminho}
                to={a.caminho}
                state={{ manterScroll: true }}
                aria-current={a.ativo ? 'page' : undefined}
                className={`border px-4 py-2 text-sm transition-colors ${
                  a.ativo
                    ? 'border-ember-500 bg-ember-700/40 text-bone-100'
                    : 'border-ink-600 text-bone-300 hover:border-ember-500/60 hover:text-bone-100'
                }`}
              >
                {a.rotulo} <span className={a.ativo ? 'text-ember-200' : 'text-bone-600'}>{a.total}</span>
              </Link>
            ))}
          </nav>

          <label className="relative block lg:w-80">
            <span className="sr-only">Buscar personagem</span>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bone-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              autoComplete="off"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar personagem ou série"
              className="w-full border border-ink-600 bg-ink-900 py-2 pl-9 pr-3 text-sm text-bone-100 placeholder:text-bone-600 focus:border-ember-500 focus:outline-none"
            />
          </label>
        </div>

        {relacionadas.length > 0 && (
          <p className="mt-8 border-l-2 border-ember-500 pl-4 text-sm leading-relaxed text-bone-300">
            Ainda não temos peça de "{busca.trim()}", mas estas são da mesma obra:{' '}
            <span className="text-bone-100">{seriesRelacionadas.join(', ')}</span>. Se quiser o personagem mesmo,{' '}
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="text-ember-300 hover:underline">
              manda no WhatsApp
            </a>{' '}
            que a gente procura o modelo.
          </p>
        )}

        {visiveis.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiveis.map((peca, i) => (
              <Reveal key={peca.slug} delay={(i % 3) * 0.06}>
                <ProductCard product={peca} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-ink-700 px-6 py-14 text-center">
            <p className="text-bone-300">
              Nenhuma peça encontrada{busca ? ` para "${busca}"` : ''}
              {categoria ? ` em ${categoria.rotulo}` : ''}.
            </p>
            <p className="mt-2 text-sm text-bone-500">
              A gente imprime sob encomenda: manda o personagem no WhatsApp que a gente procura o modelo.
            </p>
            {categoria ? (
              <Link to="/catalogo" state={{ manterScroll: true }} className="mt-6 inline-block text-sm text-ember-300 underline-offset-4 hover:underline">
                Buscar no catálogo inteiro
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setBusca('')}
                className="mt-6 text-sm text-ember-300 underline-offset-4 hover:underline"
              >
                Ver o catálogo inteiro
              </button>
            )}
          </div>
        )}

        <div className="mt-14 text-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="eyebrow inline-block border border-ember-500/60 px-10 py-4 text-bone-100 transition-colors hover:bg-ember-700/30"
          >
            Não achou? Manda o personagem →
          </a>
        </div>
      </div>
    </main>
  )
}
