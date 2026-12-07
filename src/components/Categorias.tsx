import { Link } from 'react-router-dom'
import { acharPeca, midias, pecas } from '../data/site'
import Reveal from './Reveal'
import SectionTitle from './SectionTitle'

/**
 * Entrada do catálogo na home: um card por categoria, cada um levando para
 * /catalogo/<categoria>. A lista de peças em si mora em /catalogo.
 *
 * O id continua `catalogo` para que links antigos (/#catalogo) ainda caiam
 * aqui em vez de no topo da home.
 */
export default function Categorias() {
  return (
    <section id="catalogo" className="relative border-y border-ink-800 bg-ink-950 py-24 lg:py-28">
      <div aria-hidden className="ember-field absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <SectionTitle
          eyebrow="Catálogo"
          title="Escolha um personagem!"
          blurb={`São ${pecas.length} peças para encomendar, separadas pelo tipo de obra. Cada uma é impressa em resina e pintada à mão aqui no lab.`}
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {midias.map((m, i) => {
            const capa = acharPeca(m.capa)?.fotos[0]
            const total = pecas.filter((p) => p.midia === m.id).length
            return (
              <Reveal key={m.id} delay={i * 0.06}>
                <Link
                  to={`/catalogo/${m.caminho}`}
                  className="group flex h-full flex-col overflow-hidden border border-ink-700 bg-ink-850 transition-colors hover:border-ember-500/70"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-ink-800">
                    {capa && (
                      <img
                        src={capa.sm}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-850 to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="eyebrow text-ember-300">{total} peças</p>
                    <h3 className="mt-2 font-display text-2xl text-bone-100">{m.rotulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-bone-500">{m.blurb}</p>
                    <p className="eyebrow mt-auto pt-5 text-bone-300 transition-colors group-hover:text-ember-200">Ver peças →</p>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/catalogo"
            className="eyebrow inline-block border border-ember-500/60 px-10 py-4 text-bone-100 transition-colors hover:bg-ember-700/30"
          >
            Ver o catálogo completo →
          </Link>
        </div>
      </div>
    </section>
  )
}
