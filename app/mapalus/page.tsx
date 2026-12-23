import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Bike, CarFront, MapPin, Shirt, ShoppingBasket, Smartphone, Star, Store, Utensils,
} from "lucide-react";

const PROJECTION = { href: "/mapalus/financial-projection", label: "Lihat proyeksi keuangan" };

const NAV = [
  { href: "#layanan", label: "Layanan" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#mitra", label: "Mitra" },
];

const NAME_STORY =
  "Mapalus adalah kebiasaan orang Minahasa bekerja bergiliran di kebun: hari ini di tempat saya, besok di tempat Anda. Aplikasi ini meneruskannya untuk urusan harian. Ada yang memasak, ada yang mengantar.".split(" ");

const SERVICES = [
  { icon: Utensils, name: "Makanan", text: "Pesan dari warung dan rumah makan di sekitar Anda.", tag: "Dibuka pertama di Tondano", first: true },
  { icon: ShoppingBasket, name: "Belanja", text: "Sembako dan kebutuhan rumah dari toko setempat." },
  { icon: Shirt, name: "Laundry", text: "Cucian dijemput, dicuci, lalu diantar kembali." },
  { icon: CarFront, name: "Antar Kota", text: "Perjalanan Manado, Tomohon, dan Bitung yang dipesan lebih dulu.", tag: "Menyusul" },
];

const STEPS = [
  { icon: Smartphone, who: "Pemesan", name: "Pesan", text: "Pilih menu, titik antar, dan waktunya: sekarang, pagi, siang, atau sore." },
  { icon: Store, who: "Warung", name: "Terima", text: "Warung menerima pesanan, atau menolaknya dengan alasan." },
  { icon: Bike, who: "Kurir", name: "Ambil", text: "Kurir memilih pesanan yang siap diantar. Warung juga boleh mengantar sendiri." },
  { icon: MapPin, who: "Kurir", name: "Antar", text: "Pemesan melihat nama kurir dan bisa meneleponnya." },
  { icon: Star, who: "Pemesan", name: "Nilai", text: "Pemesan menilai warung dan kurir. Tanpa penilaian, pesanan selesai sendiri setelah 24 jam." },
];

export default function MapalusPage() {
  return (
    <div lang="id">
      <a href="#isi" className="mp-skip">Langsung ke isi</a>
      <header className="mp-nav">
        <div className="mp-wrap">
          <Link href="/mapalus" className="mp-logo">
            <Image src="/mapalus/logo.svg" alt="Mapalus" width={109} height={36} priority />
          </Link>
          <nav aria-label="Utama">
            {NAV.map((item) => <a key={item.href} href={item.href} className="mp-link">{item.label}</a>)}
          </nav>
          <Link href={PROJECTION.href} className="mp-btn mp-btn--primary">{PROJECTION.label}</Link>
        </div>
      </header>

      <main id="isi">
        <section className="mp-hero">
          <div className="mp-wrap">
            <div className="mp-hero__text">
              <p className="mp-pill">Sedang dikembangkan, mulai dari Tondano</p>
              <h1>
                <span className="mp-line"><span>Pesan antar untuk </span></span>
                <span className="mp-line"><span><em>Sulawesi Utara</em></span></span>
              </h1>
              <p className="mp-hero__lead">
                Mapalus mempertemukan warga, warung, dan kurir setempat di satu aplikasi. Makanan dibuka lebih dulu,
                disusul belanja dan laundry.
              </p>
              <div className="mp-hero__actions">
                <Link href={PROJECTION.href} className="mp-btn mp-btn--primary">
                  {PROJECTION.label} <ArrowRight size={18} aria-hidden />
                </Link>
                <a href="#cara-kerja" className="mp-btn mp-btn--secondary">Lihat cara kerja</a>
              </div>
            </div>
            <div className="mp-stage">
              <Image src="/mapalus/mark.svg" alt="" width={1160} height={691} className="mp-stage__peaks" priority />
              <Image src="/mapalus/app-schedule.webp" alt="Layar pilihan waktu antar: sekarang atau nanti" width={720} height={1520} sizes="300px" className="mp-stage__phone mp-stage__phone--left" />
              <Image src="/mapalus/app-orders.webp" alt="Layar daftar pesanan aktif" width={720} height={1520} sizes="300px" className="mp-stage__phone mp-stage__phone--right" />
              <Image src="/mapalus/app-home.webp" alt="Beranda aplikasi Mapalus dengan empat layanan" width={720} height={1520} sizes="300px" className="mp-stage__phone" priority />
            </div>
          </div>
        </section>

        <section className="mp-section mp-name">
          <div className="mp-wrap">
            <h2>Arti nama Mapalus</h2>
            <p>
              {NAME_STORY.map((word, i) => (
                <span key={i} style={{ "--at": i / NAME_STORY.length } as CSSProperties}>{word} </span>
              ))}
            </p>
          </div>
        </section>

        <section className="mp-section" id="layanan">
          <div className="mp-wrap mp-split">
            <div>
              <h2 className="mp-h2">Empat layanan dalam satu aplikasi</h2>
              <ul className="mp-services">
                {SERVICES.map(({ icon: Icon, name, text, tag, first }) => (
                  <li key={name}>
                    <span className="mp-icon"><Icon size={26} strokeWidth={1.75} aria-hidden /></span>
                    <div>
                      <h3>{name}</h3>
                      <p>{text}</p>
                    </div>
                    {tag && <span className={first ? "mp-tag mp-tag--first" : "mp-tag"}>{tag}</span>}
                  </li>
                ))}
              </ul>
            </div>
            <Image src="/mapalus/app-laundry.webp" alt="Layar pilihan layanan laundry dengan harga per kilogram" width={720} height={1520} sizes="340px" />
          </div>
        </section>

        <section className="mp-section" id="cara-kerja">
          <div className="mp-wrap">
            <h2 className="mp-h2">Perjalanan satu pesanan</h2>
            <ol className="mp-steps">
              {STEPS.map(({ icon: Icon, who, name, text }) => (
                <li key={name}>
                  <span className="mp-icon"><Icon size={28} strokeWidth={1.75} aria-hidden /></span>
                  <small>{who}</small>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mp-section mp-partners" id="mitra">
          <div className="mp-wrap mp-split">
            <div>
              <h2 className="mp-h2">Aplikasi mitra untuk warung dan kurir</h2>
              <div className="mp-roles">
                <div>
                  <h3>Warung</h3>
                  <p>
                    Atur menu dan jam buka, lalu terima atau tolak pesanan dari ponsel. Untuk tiap pesanan, pilih antar
                    sendiri atau serahkan ke kurir.
                  </p>
                </div>
                <div>
                  <h3>Kurir</h3>
                  <p>
                    Daftar lewat aplikasi mitra. Setelah akun diperiksa tim Mapalus, kurir memilih sendiri pesanan yang
                    mau diantar.
                  </p>
                </div>
              </div>
            </div>
            <Image src="/mapalus/app-partner.webp" alt="Dasbor warung dengan pesanan baru yang menunggu diterima" width={720} height={1520} sizes="340px" />
          </div>
        </section>
      </main>

      <footer className="mp-section mp-close">
        <div className="mp-wrap">
          <h2 className="mp-h2">Proyeksi keuangan tiga tahun</h2>
          <p className="mp-close__lead">
            Hitungan empat layanan Mapalus untuk 36 bulan sejak peluncuran, dalam tiga skenario. Coba ubah angkanya dan
            lihat hasilnya langsung. Tersedia dalam bahasa Indonesia dan Inggris.
          </p>
          <Link href={PROJECTION.href} className="mp-btn mp-btn--primary mp-btn--xl">{PROJECTION.label}</Link>
        </div>
        <div className="mp-wrap mp-foot">
          <div>
            <Image src="/mapalus/logo.svg" alt="Mapalus" width={109} height={36} />
            <p className="mt-3">Pesan antar untuk Sulawesi Utara, mulai dari Tondano.</p>
          </div>
          <div>
            <h3>Mapalus</h3>
            {NAV.map((item) => <div key={item.href}><a href={item.href} className="mp-link">{item.label}</a></div>)}
          </div>
          <div>
            <h3>ACTIVID</h3>
            <div><Link href="/" className="mp-link">Situs ACTIVID</Link></div>
            <div><Link href="/contact" className="mp-link">Hubungi ACTIVID</Link></div>
          </div>
          <p className="mp-foot__legal">© {new Date().getFullYear()} Mapalus</p>
        </div>
      </footer>
    </div>
  );
}
