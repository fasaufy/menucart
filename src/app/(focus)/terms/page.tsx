import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { CONTACT_EMAIL } from "@/lib/contact";

// Keep both languages and the date in step.

const contactEn: LegalSection[] = CONTACT_EMAIL ? [{ heading: "Contact", body: <p>Questions: {CONTACT_EMAIL}.</p> }] : [];
const contactId: LegalSection[] = CONTACT_EMAIL ? [{ heading: "Kontak", body: <p>Pertanyaan: {CONTACT_EMAIL}.</p> }] : [];

export default function TermsPage() {
  return (
    <LegalPage
      text={{
        en: {
          title: "Terms of use",
          updated: "Updated 10 December 2026",
          sections: [
            {
              heading: "Using MenuCart",
              body: (
                <p>
                  MenuCart helps you plan meals and build a grocery list. It&apos;s free to use and needs no account.
                  Please use it for your own household planning.
                </p>
              ),
            },
            {
              heading: "Halal guidance",
              body: (
                <p>
                  Halal flags and swaps are cooking suggestions, not religious rulings. Ingredients marked
                  &ldquo;Check&rdquo; depend on the brand or source: look for a recognised halal logo. When in doubt,
                  follow the guidance of a recognised halal authority.
                </p>
              ),
            },
            {
              heading: "Ingredients and quantities",
              body: (
                <p>
                  Ingredient lists and amounts are estimates. Every line is editable; check them against how you cook,
                  and for any allergies or dietary needs.
                </p>
              ),
            },
            {
              heading: "Prices",
              body: (
                <p>
                  Prices are estimates from Badan Pangan Nasional averages and MenuCart&apos;s own estimates. What you
                  pay at the market or shop can differ. You can enter the price you paid on any line.
                </p>
              ),
            },
            {
              heading: "Your content",
              body: <p>Plans, dishes, ingredients and notes you add are yours, and they stay on your phone.</p>,
            },
            {
              heading: "Availability",
              body: (
                <p>
                  We work to keep MenuCart available, but the app is provided as is, without guarantees. Because your
                  data is stored only on your phone, clearing your browser data or uninstalling the app deletes it.
                  Features may change as we build MenuCart.
                </p>
              ),
            },
            ...contactEn,
          ],
        },
        id: {
          title: "Ketentuan Penggunaan",
          updated: "Diperbarui 10 Desember 2026",
          sections: [
            {
              heading: "Memakai MenuCart",
              body: (
                <p>
                  MenuCart membantumu merencanakan menu dan membuat daftar belanja. Gratis dan tidak perlu akun.
                  Gunakan untuk keperluan rumah tanggamu sendiri.
                </p>
              ),
            },
            {
              heading: "Panduan halal",
              body: (
                <p>
                  Tanda halal dan pengganti bahan adalah saran memasak, bukan fatwa. Bahan bertanda &ldquo;Cek&rdquo;
                  tergantung merek atau asalnya: cari logo halal resmi. Kalau ragu, ikuti panduan lembaga halal yang
                  diakui.
                </p>
              ),
            },
            {
              heading: "Bahan dan takaran",
              body: (
                <p>
                  Daftar bahan dan takarannya adalah perkiraan. Setiap baris bisa diubah; sesuaikan dengan caramu
                  memasak, juga dengan alergi atau kebutuhan makan tertentu.
                </p>
              ),
            },
            {
              heading: "Harga",
              body: (
                <p>
                  Harga adalah perkiraan dari rata-rata Badan Pangan Nasional dan perkiraan MenuCart sendiri. Harga di
                  pasar atau toko bisa berbeda. Kamu bisa mengisi harga yang kamu bayar di setiap baris.
                </p>
              ),
            },
            {
              heading: "Kontenmu",
              body: <p>Rencana, menu, bahan, dan catatan yang kamu tambahkan adalah milikmu, dan tetap tersimpan di HP-mu.</p>,
            },
            {
              heading: "Ketersediaan",
              body: (
                <p>
                  Kami berusaha agar MenuCart selalu bisa dipakai, tetapi aplikasi disediakan apa adanya, tanpa jaminan.
                  Karena datamu hanya tersimpan di HP, menghapus data browser atau aplikasi akan menghapusnya. Fitur bisa
                  berubah seiring MenuCart dikembangkan.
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
