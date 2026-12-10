import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { CONTACT_EMAIL } from "@/lib/contact";

// Describes what the app does today (guest-only, no sync, no usage records).
// Keep it in step with the app: update both languages and the date together.

const contactEn: LegalSection[] = CONTACT_EMAIL
  ? [{ heading: "Contact", body: <p>Questions about privacy or your data: {CONTACT_EMAIL}.</p> }]
  : [];
const contactId: LegalSection[] = CONTACT_EMAIL
  ? [{ heading: "Kontak", body: <p>Pertanyaan soal privasi atau datamu: {CONTACT_EMAIL}.</p> }]
  : [];

export default function PrivacyPage() {
  return (
    <LegalPage
      text={{
        en: {
          title: "Privacy policy",
          updated: "Updated 10 December 2026",
          sections: [
            {
              heading: "Everything stays on your phone",
              body: (
                <>
                  <p>
                    Your weekly plans, grocery lists, ticks, pantry choices, prices you enter, notes, settings, your own
                    dishes and any recipe edits are saved in your browser&apos;s storage on this phone. The app works
                    offline from them.
                  </p>
                  <p>
                    None of this is sent to our servers. Clearing your browser data or uninstalling the app deletes it,
                    and we can&apos;t restore it.
                  </p>
                </>
              ),
            },
            {
              heading: "No accounts",
              body: (
                <>
                  <p>MenuCart doesn&apos;t have accounts at the moment, so we don&apos;t ask for your email or name.</p>
                  <p>
                    If you created an account during our trials in October and November 2026: your plans are still on
                    your phone, and we&apos;ve deleted the copies that were synced to our servers. Your email address is
                    still held by our former sign-in provider, Clerk; ask us and we&apos;ll have it deleted.
                  </p>
                </>
              ),
            },
            {
              heading: "Your location",
              body: (
                <p>
                  &ldquo;Use my location&rdquo; reads your phone&apos;s location once to find your area, on the phone
                  itself. The location is never stored or sent anywhere.
                </p>
              ),
            },
            {
              heading: "Halal mode",
              body: (
                <p>
                  Your Halal mode choice is stored with your other settings on this phone. It&apos;s used only to show
                  halal flags and swap suggestions.
                </p>
              ),
            },
            {
              heading: "Sending your list",
              body: (
                <p>
                  When you tap &ldquo;Send via WhatsApp&rdquo;, the list text is passed to WhatsApp, and WhatsApp&apos;s
                  own privacy policy applies to what you send there. MenuCart doesn&apos;t keep a copy.
                </p>
              ),
            },
            {
              heading: "Recipe reports",
              body: (
                <p>
                  If you report a wrong ingredient in one of our recipes, the report is kept on this phone. It isn&apos;t
                  sent to us in this version.
                </p>
              ),
            },
            {
              heading: "AI and usage tracking",
              body: (
                <>
                  <p>MenuCart doesn&apos;t send your dishes to any AI service.</p>
                  <p>
                    We don&apos;t record how you use the app. During our trial in November 2026 we recorded anonymous
                    usage counts from testers; the trial has ended and those records were deleted.
                  </p>
                </>
              ),
            },
            {
              heading: "What we don't do",
              body: (
                <p>
                  We don&apos;t show ads, sell data, or use third-party analytics or tracking. The app is served by
                  Vercel, which keeps standard server logs (such as IP addresses and request times) to run and protect
                  the service.
                </p>
              ),
            },
            {
              heading: "Deleting your data",
              body: (
                <p>
                  Settings has a button to delete everything MenuCart saved on this phone. Clearing your browser data
                  does the same.
                </p>
              ),
            },
            {
              heading: "Your rights",
              body: (
                <p>
                  Indonesia&apos;s Personal Data Protection Law (UU PDP) lets you ask what personal data we hold about
                  you, and to correct or delete it. Because MenuCart keeps your plans on your phone, we hold none of
                  them; ask us about anything else and we&apos;ll respond within the time the law sets.
                </p>
              ),
            },
            {
              heading: "Changes to this policy",
              body: (
                <p>
                  If we change how we handle data, for example by bringing back accounts and sync, we&apos;ll update
                  this page and its date first and tell you in the app.
                </p>
              ),
            },
            ...contactEn,
          ],
        },
        id: {
          title: "Kebijakan Privasi",
          updated: "Diperbarui 10 Desember 2026",
          sections: [
            {
              heading: "Semuanya tersimpan di HP-mu",
              body: (
                <>
                  <p>
                    Rencana mingguan, daftar belanja, centangan, pilihan stok dapur, harga yang kamu isi, catatan,
                    pengaturan, menu buatanmu sendiri, dan perubahan resep tersimpan di penyimpanan browser di HP ini.
                    Aplikasi tetap bisa dipakai offline dengan data tersebut.
                  </p>
                  <p>
                    Semua itu tidak dikirim ke server kami. Menghapus data browser atau aplikasi akan menghapusnya, dan
                    kami tidak bisa memulihkannya.
                  </p>
                </>
              ),
            },
            {
              heading: "Tanpa akun",
              body: (
                <>
                  <p>Saat ini MenuCart tidak memakai akun, jadi kami tidak meminta email atau namamu.</p>
                  <p>
                    Kalau kamu sempat membuat akun saat uji coba kami di Oktober dan November 2026: rencanamu masih ada di
                    HP-mu, dan salinan yang tersinkron ke server kami sudah kami hapus. Alamat emailmu masih disimpan oleh
                    penyedia layanan masuk kami sebelumnya, Clerk; minta ke kami dan akan kami hapus.
                  </p>
                </>
              ),
            },
            {
              heading: "Lokasimu",
              body: (
                <p>
                  &ldquo;Pakai lokasiku&rdquo; membaca lokasi HP sekali untuk mengetahui daerahmu, langsung di HP.
                  Lokasi itu tidak pernah disimpan atau dikirim ke mana pun.
                </p>
              ),
            },
            {
              heading: "Mode halal",
              body: (
                <p>
                  Pilihan mode halal tersimpan bersama pengaturan lain di HP ini, dan hanya dipakai untuk menandai bahan
                  serta menyarankan pengganti halal.
                </p>
              ),
            },
            {
              heading: "Mengirim daftar belanja",
              body: (
                <p>
                  Saat kamu mengetuk &ldquo;Kirim lewat WhatsApp&rdquo;, teks daftar diteruskan ke WhatsApp, dan
                  kebijakan privasi WhatsApp berlaku untuk pesan yang kamu kirim. MenuCart tidak menyimpan salinannya.
                </p>
              ),
            },
            {
              heading: "Laporan resep",
              body: (
                <p>
                  Kalau kamu melaporkan bahan yang salah di salah satu resep kami, laporannya disimpan di HP ini dan
                  tidak dikirim ke kami di versi ini.
                </p>
              ),
            },
            {
              heading: "AI dan pelacakan penggunaan",
              body: (
                <>
                  <p>MenuCart tidak mengirim menumu ke layanan AI mana pun.</p>
                  <p>
                    Kami tidak mencatat cara kamu memakai aplikasi. Selama uji coba di November 2026, kami mencatat
                    jumlah penggunaan tanpa identitas dari para penguji; uji coba sudah selesai dan catatan itu sudah
                    dihapus.
                  </p>
                </>
              ),
            },
            {
              heading: "Yang tidak kami lakukan",
              body: (
                <p>
                  Kami tidak menampilkan iklan, tidak menjual data, dan tidak memakai analitik atau pelacak pihak ketiga.
                  Aplikasi disajikan oleh Vercel, yang menyimpan log server standar (seperti alamat IP dan waktu akses)
                  untuk menjalankan dan melindungi layanan.
                </p>
              ),
            },
            {
              heading: "Menghapus datamu",
              body: (
                <p>
                  Di Pengaturan ada tombol untuk menghapus semua yang disimpan MenuCart di HP ini. Menghapus data
                  browser juga akan menghapusnya.
                </p>
              ),
            },
            {
              heading: "Hak-hakmu",
              body: (
                <p>
                  Undang-Undang Pelindungan Data Pribadi (UU PDP) memberimu hak untuk menanyakan data pribadi apa yang
                  kami simpan tentangmu, serta meminta perbaikan atau penghapusannya. Karena rencanamu tersimpan di HP,
                  kami tidak menyimpannya; untuk hal lain, tanyakan ke kami dan kami akan menjawab dalam batas waktu
                  yang ditetapkan undang-undang.
                </p>
              ),
            },
            {
              heading: "Perubahan kebijakan ini",
              body: (
                <p>
                  Kalau cara kami menangani data berubah, misalnya saat akun dan sinkronisasi diaktifkan lagi, kami akan
                  memperbarui halaman ini beserta tanggalnya lebih dulu dan memberi tahu di aplikasi.
                </p>
              ),
            },
            ...contactId,
          ],
        },
      }}
    />
  );
}
