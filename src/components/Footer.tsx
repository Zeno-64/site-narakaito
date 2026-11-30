import { Link } from 'react-router-dom'
import { instagramUrl, whatsappUrl } from '../data/site'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer id="contato" className="border-t border-ink-800 bg-ink-900">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <img
            src="/images/logo-full.png"
            alt="Narakaito Lab"
            className="h-28 w-auto"
            width={752}
            height={748}
          />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-bone-500">
            Colecionáveis em resina, impressos em 3D e pintados à mão, peça por peça.
            Operação independente em São Paulo, sob encomenda.
          </p>
        </div>

        <div>
          <p className="eyebrow text-bone-100">Navegar</p>
          <ul className="mt-5 space-y-3 text-sm text-bone-500">
            <li>
              <Link to="/#catalogo" className="transition-colors hover:text-ember-200">
                Catálogo
              </Link>
            </li>
            <li>
              <Link to="/#lab" className="transition-colors hover:text-ember-200">
                Narakaito
              </Link>
            </li>
            <li>
              <Link to="/#sobre" className="transition-colors hover:text-ember-200">
                Sobre
              </Link>
            </li>
            <li>
              <Link to="/#faq" className="transition-colors hover:text-ember-200">
                FAQ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-bone-100">Falar com a gente</p>
          <ul className="mt-5 space-y-3 text-sm text-bone-500">
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ember-200"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ember-200"
              >
                Instagram
              </a>
            </li>
          </ul>
          <p className="eyebrow mt-8 text-[0.625rem] text-bone-600">
            São Paulo, SP · Produção sob encomenda
          </p>
        </div>
      </div>

      <div className="border-t border-ink-800">
        <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
          <p className="eyebrow text-[0.625rem] text-bone-600">
            © {year} Narakaito Lab · Todos os direitos reservados
          </p>

          {/* Assinatura de quem fez o site: linha própria, separada do rodapé da loja por um traço curto.
              Só o nome é sublinhado, para ficar claro que é link. */}
          <div className="mt-4 flex flex-col items-center">
            <span aria-hidden="true" className="block w-8 border-t border-ink-800" />
            <a
              href="https://zeno.dev.br/?ref=narakaito"
              target="_blank"
              rel="noopener"
              aria-label="Site por Zeno"
              className="eyebrow mt-2 inline-flex min-h-12 items-center gap-1 px-2 text-[0.625rem] text-bone-600 transition-colors hover:text-ember-200"
            >
              Site por
              <span className="text-bone-100 underline decoration-ember-200 underline-offset-4">
                Zeno
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
