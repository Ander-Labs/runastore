import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => (
  <section className="runa-hero relative isolate min-h-[560px] overflow-hidden text-[#fff9f0] small:min-h-[650px]">
    <Image
      src="/food/hero.webp"
      alt="Torta artesanal de chocolate con flores y cacao"
      fill
      priority
      sizes="100vw"
      className="runa-hero-image -z-20 object-cover"
    />
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#21100c]/95 via-[#31121d]/55 to-transparent" />
    <div className="content-container flex min-h-[560px] items-center py-16 small:min-h-[650px]">
      <div className="max-w-2xl text-[#fff9f0]">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#f0c48f]">
          Repostería artesanal
        </p>
        <h1 className="max-w-xl text-5xl leading-[1.04] text-[#fff9f0] small:text-7xl">
          Repostería con inspiración peruana
        </h1>
        <p className="mt-6 max-w-md text-base leading-7 text-[#f8e9dc] small:text-lg">
          Postres, tortas y chocolatería artesanal por encargo. Sabores de nuestra tierra para tus ocasiones favoritas.
        </p>
        <LocalizedClientLink
          href="/store"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#f0c48f] px-6 py-3 font-semibold text-[#2d1813] transition hover:bg-[#f5d6b0]"
        >
          Explorar la tienda <span aria-hidden="true">→</span>
        </LocalizedClientLink>
      </div>
    </div>
  </section>
)

export default Hero
