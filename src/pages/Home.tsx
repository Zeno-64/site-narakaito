import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import About from '../components/About'
import Lab from '../components/Lab'
import BeforeAfter from '../components/BeforeAfter'
import Differentials from '../components/Differentials'
import Faq from '../components/Faq'
import Hero from '../components/Hero'
import Categorias from '../components/Categorias'
import { definirMeta } from '../lib/meta'

export default function Home() {
  const { hash } = useLocation()

  // Chegando de outra página com âncora (/#catalogo), o alvo só existe
  // depois que a home monta — por isso o scroll acontece aqui.
  useEffect(() => {
    definirMeta(
      'Narakaito Lab · Colecionáveis em Resina Pintados à Mão',
      'Figures colecionáveis em resina, impressas em 3D e pintadas à mão, peça por peça. Operação independente em São Paulo, sob encomenda.',
    )
    if (!hash) return
    const alvo = document.querySelector(hash)
    if (alvo) alvo.scrollIntoView()
  }, [hash])

  return (
    <main>
      <Hero />
      <Differentials />
      <Categorias />
      <BeforeAfter />
      <Lab />
      <About />
      <Faq />
    </main>
  )
}
