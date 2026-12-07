import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { midias, whatsappUrl } from '../data/site'

// com o "/" na frente, funcionam tanto na home quanto dentro de /peca/:slug
const nav = [
  { label: 'Início', href: '/' },
  { label: 'Catálogo', href: '/catalogo' },
  { label: 'O Lab', href: '/#lab' },
  { label: 'Sobre', href: '/#sobre' },
  { label: 'FAQ', href: '/#faq' },
]

export default function Header() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // 2) "Início" aponta para "/" sem âncora. Estando já na home, o react-router
  //    vê a mesma rota, não dispara navegação nenhuma e o clique morria ali.
  //    O scroll agora é explícito: suave quando já estamos na home, seco
  //    quando o clique também troca de página.
  const aoClicar = (href: string) => {
    setOpen(false)
    if (href !== '/') return
    // 'instant', não 'auto': o html tem scroll-behavior: smooth, e 'auto'
    // herdaria isso -- a volta de uma página de peça sairia rolando o site
    // inteiro por baixo durante a troca de rota.
    window.scrollTo({ top: 0, behavior: pathname === '/' ? 'smooth' : 'instant' })
  }

  // tira o foco do link clicado, senão o focus-within deixa o menu aberto
  const fecharMenu = () => (document.activeElement as HTMLElement | null)?.blur()

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b border-ink-700 backdrop-blur-md transition-colors duration-300 ${
        solid ? 'bg-ink-950/95' : 'bg-ink-950/75'
      }`}
    >
      {/* Fio de brasa por baixo da barra: separa a navegação do resto da
          página mesmo com o scroll no topo. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-ember-500/70 to-transparent"
      />
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Narakaito Lab, início">
          {/* Lockup horizontal: a chama ao lado do wordmark, para caber na altura do header */}
          <img
            src="/images/logo-mark.png"
            alt=""
            aria-hidden
            className="h-11 w-auto md:h-12"
            width={366}
            height={628}
          />
          <img
            src="/images/logo-wordmark.png"
            alt="Narakaito Lab"
            className="ml-3 h-4 w-auto md:h-[18px]"
            width={752}
            height={81}
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {nav.map((item) =>
            item.href === '/catalogo' ? (
              // Catálogo abre as categorias ao passar o mouse (ou focar pelo
              // teclado); clicar no próprio item leva ao catálogo inteiro.
              <div key={item.href} className="group relative">
                <Link
                  to={item.href}
                  onClick={() => aoClicar(item.href)}
                  className="eyebrow flex items-center gap-1.5 py-7 text-bone-300 transition-colors hover:text-ember-200"
                >
                  {item.label}
                  <span aria-hidden className="text-[0.6rem] transition-transform group-hover:rotate-180">▾</span>
                </Link>
                <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 border border-ink-700 bg-ink-950/98 py-2 opacity-0 shadow-xl transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <Link
                    to="/catalogo"
                    onClick={fecharMenu}
                    className="block px-5 py-3 text-sm text-bone-100 transition-colors hover:bg-ink-800 hover:text-ember-200"
                  >
                    Todas as peças
                  </Link>
                  {midias.map((m) => (
                    <Link
                      key={m.id}
                      to={`/catalogo/${m.caminho}`}
                      onClick={fecharMenu}
                      className="block px-5 py-3 text-sm text-bone-300 transition-colors hover:bg-ink-800 hover:text-ember-200"
                    >
                      {m.rotulo}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => aoClicar(item.href)}
                className="eyebrow text-bone-300 transition-colors hover:text-ember-200"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="eyebrow hidden border border-ember-500/60 px-5 py-3 text-bone-100 transition-colors hover:bg-ember-700/30 md:inline-block"
          >
            Orçamento
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center border border-ink-600 text-bone-300 lg:hidden"
            aria-expanded={open}
            aria-label="Abrir menu"
          >
            <span aria-hidden>{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-ink-700 bg-ink-950/98 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col px-5">
            {nav.map((item) => (
              <div key={item.href} className="border-b border-ink-800">
                <Link
                  to={item.href}
                  onClick={() => aoClicar(item.href)}
                  className="eyebrow block py-4 text-bone-300"
                >
                  {item.label}
                </Link>
                {item.href === '/catalogo' && (
                  <div className="-mt-1 flex flex-col pb-3 pl-4">
                    {midias.map((m) => (
                      <Link
                        key={m.id}
                        to={`/catalogo/${m.caminho}`}
                        onClick={() => setOpen(false)}
                        className="py-2 text-sm text-bone-500"
                      >
                        {m.rotulo}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="eyebrow py-4 text-ember-200"
            >
              Falar no WhatsApp →
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
