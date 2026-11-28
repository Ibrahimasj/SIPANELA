
import Footer from '../../components/common/Footer.jsx';
import Navbar from '../../components/common/Navbar.jsx';
import Icon from '../../components/common/Icon';

export default function Tentang() {
    return (
        <div className="min-h-screen bg-white text-[#102B49]">
            <Navbar activePage="Tentang" />

            <main>
                <section className="mx-auto max-w-7xl px-6 pb-12 pt-10 sm:px-8 sm:pt-12">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#D5E2EC] bg-[#F0F6FA] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#0B3C65]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#1A9CC8]" />
                            Profil Organisasi
                        </span>

                        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B3C65] sm:text-4xl">
                            TENTANG KAMII
                        </h1>

                        <span className="mx-auto mt-2 block h-1 w-12 rounded-full bg-[#0B3C65]" />

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#52657C]">
                            Mengenal lebih dekat SATGAS P4GN POLINELA dalam mewujudkan lingkungan pendidikan vokasi yang bersih, aman, dan berintegritas tanpa toleransi terhadap peredaran dan penyalahgunaan narkoba.
                        </p>
                    </div>

                    {/* Visi dan Misi */}
                    <div className="mx-auto mt-10 grid max-w-7xl gap-5 md:grid-cols-2">

                        {/* Visi */}
                        <article className="relative overflow-hidden rounded-lg border border-[#E0E7ED] bg-[#F7F9FA] p-6 shadow-sm">
                            <div className="absolute right-0 top-0 h-16 w-16 rounded-bl-2xl bg-[#0B3C65]/4" />

                            <div className="relative">
                                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E4EBF0] text-[#0B3C65]">
                                    <Icon name="eye-outline" className="h-5 w-5" />
                                </span>

                                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#71849B]">
                                    Pedoman Utama
                                </p>

                                <h2 className="mt-1 text-2xl font-extrabold text-[#0B3C65]">
                                    VISI
                                </h2>

                                <p className="mt-2 max-w-md text-sm font-semibold italic leading-relaxed text-[#1E293B]">
                                    “Menjadi Kampus Bersinar (Bersih dari Narkoba) dan Berintegritas Tinggi.”
                                </p>

                                <p className="mt-10 flex items-center gap-1.5 text-[10px] text-[#52657C]">
                                    <span className="text-emerald-600">◎</span>
                                    Standar Nasional Kemendiktisaintek &amp; BNN RI
                                </p>
                            </div>
                        </article>

                        {/* Misi */}
                        <article className="relative overflow-hidden rounded-lg border border-[#0B3C65] bg-[#0D3D64] p-6 text-white shadow-sm">
                            <div className="absolute right-0 top-0 h-16 w-16 rounded-bl-2xl bg-black/10" />

                            <div className="relative">
                                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/15">
                                    <Icon name="power" className="h-5 w-5" />
                                </span>

                                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B7CADA]">
                                    Misi Operasional
                                </p>

                                <h2 className="mt-1 text-2xl font-extrabold">
                                    MISI
                                </h2>

                                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#E1EAF1]">
                                    “Melakukan deteksi dini dan screening komprehensif, edukasi preventif terstruktur, serta penyelenggaraan layanan advokasi, rehabilitasi dan konseling dalam upaya P4GN terpadu di lingkungan kampus Politeknik Negeri Lampung.”
                                </p>

                                <p className="mt-5 flex items-center gap-1.5 text-[10px] text-[#B7CADA]">
                                    <span>◉</span>
                                    Tindakan Berkelanjutan &amp; Perlindungan Korban
                                </p>
                            </div>
                        </article>

                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
