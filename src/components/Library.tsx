import { useState } from 'react'
import { midias, pecas, whatsappUrl, type Midia } from '../data/site'
import ProductCard from './ProductCard'
import Reveal from './Reveal'
import SectionTitle from './SectionTitle'

/** Minúsculas e sem acento, para "boticario" achar "Boticário". */
function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** O que a busca olha em cada peça: nome, série e quem esculpiu. */
const indice = new Map(
  pecas.map((p) => [p.slug, normalizar([p.nome, p.serie, p.escultor, p.estudio].filter(Boolean).join(' '))]),
)

/**
 * O catálogo inteiro numa seção só.
 *
 * Antes eram duas — "Saindo da bancada" com as peças fotografadas aqui e esta
 * com os modelos — em cards de desenhos diferentes, o que fazia a maior parte
 * do que a gente oferece parecer categoria inferior. Agora todas usam o mesmo
 * card, com carrossel de fotos, e o que muda entre elas é o crédito da imagem.
 *
 * Com o catálogo passando de 60 peças, a lista ganhou botões por tipo de obra
 * (o campo `midia` de cada peça) e uma busca por nome, série ou escultor. Os
 * dois se somam: "Games" + "zelda" mostra só os Links.
 *
 * O id continua sendo `catalogo`: é para cá que apontam o menu, o rodapé, o
 * botão do hero e a trilha da página de peça.
 */
export default function Library() {
  const [midia, setMidia] = useState<Midia | null>(null)
  const [busca, setBusca] = useState('')

  const termos = normalizar(busca).split(/\s+/).filter(Boolean)
  const visiveis = pecas.filter(
    (p) => (!midia || p.midia === midia) && termos.every((t) => indice.get(p.slug)!.includes(t)),
  )

  const botoes: { id: Midia | null; rotulo: string; total: number }[] = [
    { id: null, rotulo: 'Todos', total: pecas.length },
    ...midias.map((m) => ({ ...m, total: pecas.filter((p) => p.midia === m.id).length })),
  ]

  return (
    <section id="catalogo" className="relative border-y border-ink-800 bg-ink-950 py-24 lg:py-28">
      <div aria-hidden className="ember-field absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <SectionTitle
          eyebrow="Catálogo"
          title="Escolha um personagem!"
          blurb="Tudo que dá para encomendar. As imagens são a arte de divulgação de quem esculpiu cada modelo — a sua peça é impressa e pintada aqui no lab."
        />

        <div className="mt-12 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filtrar por tipo de obra" className="flex flex-wrap gap-2">
            {botoes.map((b) => {
              const ativo = midia === b.id
              return (
                <button
                  key={b.rotulo}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => setMidia(b.id)}
                  className={`border px-4 py-2 text-sm transition-colors ${
                    ativo
                      ? 'border-ember-500 bg-ember-700/40 text-bone-100'
                      : 'border-ink-600 text-bone-300 hover:border-ember-500/60 hover:text-bone-100'
                  }`}
                >
                  {b.rotulo} <span className={ativo ? 'text-ember-200' : 'text-bone-600'}>{b.total}</span>
                </button>
              )
            })}
          </div>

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
            <p className="text-bone-300">Nenhuma peça encontrada{busca ? ` para "${busca}"` : ''}.</p>
            <p className="mt-2 text-sm text-bone-500">
              A gente imprime sob encomenda: manda o personagem no WhatsApp que a gente procura o modelo.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusca('')
                setMidia(null)
              }}
              className="mt-6 text-sm text-ember-300 underline-offset-4 hover:underline"
            >
              Ver o catálogo inteiro
            </button>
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
    </section>
  )
}
