
export default function Footer() {
  return (
    <footer className="w-full bg-[#0B3C65] py-8 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 text-xs md:flex-row">

        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="font-bold tracking-wider">SIPANELA</span>
          </div>

          <p className="text-gray-300">
            Sistem Pelaporan Anti Narkoba.
            <br></br>Politeknik Negeri Lampung
          </p>
        </div>

        <nav
          className="flex flex-wrap items-center justify-center gap-6 font-medium text-gray-300"
          aria-label="Kontak SIPANELA"
        >
          <a
            href="mailto:satgasantinarkoba@contoh.com"
            className="transition-colors hover:text-white"
          >
            Email
          </a>

          <a
            href="https://wa.me/6285380037237"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            WhatsApp
          </a>

          <a
            href="https://www.instagram.com/satgasantinarkoba_polinela?fqnt=MW54d2VuOXl6MTF6NQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            Instagramm
          </a>
        </nav>

      </div>
    </footer>
  );
}
