# Optimasi Pengambilan Data dan Responsivitas Aplikasi Mobile Flutter Berbasis REST API Menggunakan Persistent HTTP Client, Server-Side Pagination, dan Debounced Search

**Muhammad¹**  
¹Program Studi Teknik Informatika, Fakultas Ilmu Komputer  
*Email: [isi_email_mahasiswa@kampus.ac.id]*

---

## Abstrak

Aplikasi mobile berbasis *cross-platform* Flutter yang berkomunikasi dengan layanan *Representational State Transfer* (REST) API sering menghadapi degradasi performa ketika volume data bertambah. Pola pengambilan data naif seperti *full fetch* tanpa pembatasan halaman, pembuatan koneksi soket HTTP baru pada setiap permintaan (*unpooled client*), serta pemanggilan API berulang pada setiap ketikan pencarian (*unthrottled search*) menyebabkan pembengkakan *payload*, tingginya latensi, dan turunnya responsivitas antarmuka. Penelitian ini merancang dan mengevaluasi empat teknik optimasi terintegrasi pada aplikasi mobile Flutter studi kasus TALENTA v2.0 yang terhubung dengan backend FastAPI, yaitu: (1) *persistent injectable* `http.Client` dengan *TCP keep-alive connection pooling*, (2) *server-side pagination* berbasis parameter `skip`/`limit` disertai header `X-Total-Count` dan model generik `PaginatedResult<T>`, (3) *debounced server-side search* (`?q=`) dengan jendela `320 ms` serta mekanisme pencegahan *race condition*, dan (4) *skeleton placeholder loading*. Pengujian empiris dilakukan pada empat skala dataset ($N = 36, 100, 500, 1.000$ baris), uji 50 permintaan sekuensial, analisis reduksi permintaan pencarian, serta verifikasi otomatis lintas lapisan. Hasil eksperimen menunjukkan bahwa *server-side pagination* menurunkan ukuran *payload* hingga **97,9%** (dari 254,39 KB menjadi 5,23 KB) dan menurunkan latensi rata-rata sebesar **77,9%** (dari 30,47 ms menjadi 6,72 ms) pada $N = 1.000$. Penerapan *persistent* `http.Client` mempercepat 50 permintaan sekuensial sebesar **70,0%** (dari 1.161,24 ms menjadi 348,74 ms), sedangkan *debounced search* `320 ms` mereduksi jumlah permintaan HTTP sebesar **66,7% hingga 90,9%**. Seluruh implementasi lolos analisis statis (`0 issue`), **22/22** pengujian unit dan widget otomatis (termasuk uji layar sempit `360×740 px` tanpa *overflow*), serta berhasil dikompilasi menjadi APK rilis Android (`48,9 MB`).

**Kata Kunci:** Flutter, REST API, *HTTP Connection Pooling*, *Server-Side Pagination*, *Debounced Search*, Performa Aplikasi Mobile.

---

## Abstract

Cross-platform Flutter mobile applications that consume Representational State Transfer (REST) APIs frequently experience performance degradation as dataset volumes grow. Naive data-fetching patterns—such as unpaginated full fetches, opening a new TCP socket per HTTP request (unpooled client), and firing API calls on every keystroke during live search—increase network payload sizes, inflate response latency, and degrade user interface responsiveness. This study designs and evaluates four integrated optimization techniques implemented in the TALENTA v2.0 Flutter mobile application backed by FastAPI: (1) a persistent, injectable `http.Client` utilizing HTTP/1.1 keep-alive connection pooling, (2) offset-based server-side pagination (`skip`/`limit`) paired with the `X-Total-Count` response header and a generic `PaginatedResult<T>` model, (3) debounced server-side search (`?q=`) using a `320 ms` timer window with stale-response guards, and (4) card-based skeleton loading placeholders. Empirical benchmarks were conducted across four dataset scales ($N = 36, 100, 500, 1,000$ records), 50 sequential HTTP requests, keystroke-level search traffic analysis, and automated quality verification. Results demonstrate that server-side pagination reduces response payload size by up to **97.9%** (from 254.39 KB to 5.23 KB) and lowers mean latency by **77.9%** (from 30.47 ms to 6.72 ms) at $N = 1,000$. Persistent HTTP connection pooling achieves a **70.0%** speedup across 50 sequential requests (from 1,161.24 ms to 348.74 ms), while `320 ms` debounced search reduces search HTTP requests by **66.7% to 90.9%**. The implementation passes static analysis with zero issues, succeeds on **22/22** automated unit and widget tests (including zero layout overflow on a narrow `360×740 px` viewport), and builds cleanly into an Android release APK (`48.9 MB`).

**Keywords:** Flutter, REST API, HTTP Connection Pooling, Server-Side Pagination, Debounced Search, Mobile Application Performance.

---

## 1. Pendahuluan

Pengembangan aplikasi mobile modern semakin banyak mengadopsi kerangka kerja lintas platform seperti Flutter karena kemampuannya menghasilkan kode native Android, iOS, dan Web dari satu basis kode Dart [1], [2]. Meskipun demikian, kualitas pengalaman pengguna (*user experience*) pada aplikasi mobile tidak hanya ditentukan oleh *frame rate* perenderan antarmuka, melainkan sangat dipengaruhi oleh efisiensi lapisan komunikasi jaringan terhadap layanan backend REST API [3], [4].

Pada tahap awal pengembangan prototipe, pengembang aplikasi mobile kerap menerapkan tiga pola komunikasi jaringan yang kurang optimal. Pertama, pemanggilan *endpoint* daftar secara penuh (*full fetch*) tanpa paginasi membuat seluruh baris basis data diserialisasi ke JSON dan dikirim sekaligus ke perangkat mobile, sehingga konsumsi *bandwidth*, waktu *parsing* JSON di *main isolate*, dan penggunaan memori meningkat secara linier terhadap pertumbuhan data [5], [6]. Kedua, penggunaan fungsi top-level `http.get()` atau `http.post()` pada paket `http` Dart secara berulang tanpa berbagi instans `http.Client` menyebabkan pembukaan dan penutupan koneksi TCP baru pada setiap permintaan, sehingga menambah *overhead* *handshake* jaringan [7], [8]. Ketiga, fitur pencarian langsung (*live search*) yang memicu permintaan API pada setiap perubahan karakter menimbulkan banjir permintaan (*request flooding*) serta berpotensi menghasilkan kondisi balapan (*race condition*) ketika respons permintaan lama tiba lebih lambat daripada respons terbaru [9]. Di sisi antarmuka, penggunaan indikator muat layar penuh (*full-screen spinner*) selama proses pengambilan data juga menurunkan persepsi kecepatan (*perceived performance*) pengguna [10].

Sejumlah penelitian sebelumnya telah membahas optimasi kinerja REST API dan aplikasi mobile secara terpisah, seperti perbandingan metode paginasi *offset* vs *cursor* pada sisi server [5], pemanfaatan *caching* lokal pada Flutter [4], maupun optimasi *connection reuse* pada protokol HTTP/1.1 [7]. Namun, masih sedikit kajian yang mengevaluasi kombinasi terintegrasi antara *persistent injectable* `http.Client`, *server-side pagination* berbasis header `X-Total-Count`, *debounced server-side search* (`?q=`), dan *skeleton loading* secara *end-to-end* pada arsitektur Flutter–FastAPI beserta verifikasi pengujian otomatisnya (*MockClient* dan uji *viewport* sempit).

Berdasarkan celah permasalahan tersebut, penelitian ini memberikan empat kontribusi spesifik pada pengembangan aplikasi mobile Flutter (studi kasus **TALENTA v2.0**):
1. Refaktorisasi lapisan layanan API dari pemanggilan HTTP tanpa *pooling* menjadi *persistent injectable* `http.Client` yang mendukung *TCP keep-alive* sekaligus memudahkan injeksi `MockClient` pada pengujian unit.
2. Implementasi *server-side pagination* (`skip`/`limit` + header `X-Total-Count`) terpadu antara backend FastAPI dan klien Flutter melalui model generik `PaginatedResult<T>` dengan deduplikasi ID dan sinkronisasi batas akhir halaman.
3. Penerapan *debounced server-side search* (`320 ms`, parameter `?q=`) yang dilengkapi mekanisme penolakan respons usang (*anti-stale query guard*) serta *skeleton placeholder* untuk menjaga kelancaran antarmuka.
4. Evaluasi kuantitatif lintas skala dataset ($N = 36$ hingga $N = 1.000$), pengujian *connection pooling* (50 permintaan), analisis reduksi lalu lintas pencarian, dan validasi kualitas perangkat lunak melalui 22 pengujian otomatis serta kompilasi APK rilis.

---

## 2. Metode Penelitian

### 2.1 Arsitektur Komunikasi Mobile–Backend
Sistem yang dievaluasi terdiri atas klien mobile berbasis **Flutter 3.38.3 (Dart)** dan server REST API berbasis **FastAPI (Python)** dengan **SQLAlchemy 2.0 ORM** dan basis data relasional **SQLite/PostgreSQL** yang dikelola melalui migrasi **Alembic**. Klien mobile berkomunikasi dengan lima *endpoint* daftar utama yang mendukung paginasi dan pencarian, yaitu `/api/courses`, `/api/roles`, `/api/taxonomies`, `/api/auth/users`, dan `/api/analyze/history`.

Alur komunikasi teroptimasi dirancang dalam empat lapisan tanggung jawab:
1. **UI Layer (Portal & Tab Flutter):** Menangani input pencarian dengan *debounce*, menampilkan *skeleton loading* saat pemuatan awal, merender daftar kartu modular, serta menyediakan tombol *"Muat Lebih Banyak"* berbasis jumlah total aktual dari server.
2. **Service Layer (`ApiService`):** Mengelola satu instans `http.Client` persisten untuk seluruh 28 panggilan HTTP, membangun URI berparameter (`q`, `skip`, `limit`), membaca header `X-Total-Count`, dan memetakan respons ke `PaginatedResult<T>`.
3. **API & Query Layer (FastAPI + SQLAlchemy):** Menerapkan penyaringan *case-insensitive* (`ILIKE`) pada kolom relevan, menghitung total baris terfilter untuk header `X-Total-Count` (yang diekspos melalui CORS `expose_headers`), lalu menerapkan klausa `OFFSET` dan `LIMIT`.
4. **Verification Layer:** Menguji parsing model, kontrak HTTP via `MockClient`, tata letak antarmuka pada resolusi layar sempit (`360×740 px`), serta kompilasi rilis Android.

### 2.2 Persistent Injectable HTTP Client
Sebelum optimasi, `ApiService` memanggil fungsi statis `http.get(...)`, `http.post(...)`, dan `request.send()` secara langsung, sehingga setiap permintaan membuka soket TCP baru. Pada rancangan baru, seluruh permintaan—termasuk unggah berkas *multipart*—diarahkan melalui satu properti `static http.Client httpClient = http.Client()` yang mempertahankan koneksi *keep-alive* sesuai RFC 9112 [7]. Disediakan pula metode `resetHttpClient()` yang menutup koneksi client lama (`httpClient.close()`) sebelum membuat instans baru untuk mencegah kebocoran sumber daya (*resource leak*), sekaligus memungkinkan penggantian client dengan `MockClient` selama pengujian otomatis.

### 2.3 Server-Side Pagination (`skip`/`limit` + `X-Total-Count`)
Pada sisi backend FastAPI, setiap *endpoint* koleksi menerima parameter kueri opsional `skip` ($\ge 0$) dan `limit` ($1 \le \text{limit} \le 200$). Server menghitung `total_count` setelah filter diterapkan dan menuliskannya ke header HTTP `X-Total-Count`.

Pada sisi Flutter, dibuat model generik `PaginatedResult<T>` yang menyimpan daftar `items`, `total`, `skip`, dan `limit`, serta properti komputasi:

$$\text{hasMore} = (\text{skip} + |\text{items}|) < \text{total}$$

Portal Kandidat memuat ukuran halaman (`_pageSize`) sebesar **20 item**, sedangkan Portal Admin/HRD memuat **25 item**. Saat pengguna menekan tombol *"Muat Lebih Banyak"*, klien mengambil halaman berikutnya dengan `skip = items.length`, menggabungkan data baru dengan deduplikasi berbasis `id` agar tidak terjadi duplikasi saat data bergeser di server, serta menyinkronkan nilai total lokal apabila `page.items.isEmpty` agar tombol tidak terjebak (*stuck*).

### 2.4 Debounced Server-Side Search & Skeleton Loading
Untuk mencegah pemanggilan API berlebihan saat pengguna mengetik kata kunci pencarian pada tab Eksplorasi, diterapkan mekanisme *debouncing* berbasis `Timer(Duration(milliseconds: 320))`. Setiap ketikan membatalkan *timer* sebelumnya sehingga permintaan ke backend (`?q=<kata_kunci>&skip=0&limit=20`) hanya dikirim sekali setelah pengguna berhenti mengetik selama `320 ms`. Selain itu, variabel `_activeCatalogQuery` digunakan sebagai *stale-response guard*: jika respons jaringan dari kueri lama tiba setelah pengguna mengganti kata kunci, respons lama diabaikan sehingga tampilan tetap konsisten dengan input terbaru. Untuk meningkatkan *perceived performance*, indikator muat layar penuh diganti dengan `DokterianSkeletonCard` saat pemuatan awal dan `LinearProgressIndicator` tipis (`2,5 px`) saat pembaruan latar belakang.

### 2.5 Skenario Eksperimen dan Metrik Evaluasi
Pengujian empiris dijalankan secara terisolasi menggunakan salinan basis data sementara agar tidak memengaruhi basis data produksi, dengan empat skenario pengukuran:
1. **Benchmark Skala Dataset:** Membandingkan *Full Fetch* (`/api/courses`), *Server-Side Pagination* (`/api/courses?skip=0&limit=20`), dan *Server-Side Search* (`/api/courses?q=Python&skip=0&limit=20`) pada $N \in \{36, 100, 500, 1.000\}$ baris (masing-masing 15 kali pengulangan setelah *warmup*). Metrik: ukuran *payload* (KB), latensi rata-rata (ms), dan latensi persentil ke-95 / P95 (ms).
2. **Benchmark HTTP Connection Pooling:** Menjalankan 50 permintaan sekuensial ke `/api/courses?skip=0&limit=20` pada $N = 500$ dalam dua mode: *Unpooled* (`Connection: close` untuk mensimulasikan pembukaan soket baru tiap permintaan) vs *Persistent Client* (*keep-alive* aktif).
3. **Analisis Reduksi Permintaan Debounce:** Membandingkan jumlah permintaan HTTP pada 4 kata kunci nyata (`"SQL"`, `"Python"`, `"Kubernetes"`, `"Backend Dev"`) antara mode tanpa *debounce* (per karakter) vs *debounce* `320 ms`.
4. **Verifikasi Kualitas Perangkat Lunak:** Menjalankan `flutter analyze`, `flutter test` (unit test model, *MockClient* API test, widget test termasuk uji layar sempit `360×740 px`), serta kompilasi `flutter build apk --release`.

---

## 3. Hasil dan Pembahasan

### 3.1 Evaluasi Ukuran Payload dan Latensi Lintas Skala Dataset
Hasil pengukuran *Full Fetch*, *Server-Side Pagination* (`limit=20`), dan *Server-Side Search* (`?q=Python&limit=20`) pada empat skala dataset disajikan pada **Tabel 1** dan divisualisasikan pada **Gambar 1**.

**Tabel 1.** Perbandingan Ukuran *Payload* dan Latensi Respons pada Skala Dataset $N = 36$ hingga $N = 1.000$

| Skala Data ($N$) | Full Fetch Payload (KB) | Paginated `limit=20` Payload (KB) | Reduksi Payload | Full Fetch Mean / P95 (ms) | Paginated `limit=20` Mean / P95 (ms) | Reduksi Latensi Mean | Search `?q=Python` Payload / Mean |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **36** | 9,43 KB | 5,25 KB | **44,4%** | 8,65 / 12,01 ms | 7,14 / 10,66 ms | **17,5%** | 0,52 KB / 8,70 ms |
| **100** | 25,50 KB | 5,23 KB | **79,5%** | 8,67 / 11,99 ms | 7,36 / 9,64 ms | **15,1%** | 2,26 KB / 8,41 ms |
| **500** | 126,78 KB | 5,23 KB | **95,9%** | 17,48 / 48,74 ms | 7,76 / 9,43 ms | **55,6%** | 5,06 KB / 9,62 ms |
| **1.000** | 254,39 KB | 5,23 KB | **97,9%** | 30,47 / 75,44 ms | 6,72 / 7,30 ms | **77,9%** | 5,08 KB / 10,85 ms |

![Perbandingan Payload dan Latensi](figures/fig_01_payload_latency_comparison.png)  
**Gambar 1.** (a) Perbandingan ukuran *payload* respons (KB) dan (b) latensi rata-rata respons (ms) antara *Full Fetch*, *Server-Side Pagination* (`limit=20`), dan *Server-Side Search* (`?q=Python`) pada skala $N = 36$ hingga $N = 1.000$.

Dari **Tabel 1** dan **Gambar 1**, terlihat bahwa pada mode *Full Fetch*, ukuran *payload* tumbuh secara linier ($O(N)$) dari 9,43 KB ($N=36$) menjadi 254,39 KB ($N=1.000$), disertai lonjakan latensi P95 hingga 75,44 ms. Sebaliknya, pada mode *Server-Side Pagination* (`limit=20`), ukuran *payload* tetap konstan ($O(1)$) di kisaran **5,23–5,25 KB** dan latensi rata-rata stabil di **6,72–7,76 ms** meskipun jumlah baris meningkat hampir 28 kali lipat. Pada $N = 1.000$, pendekatan ini menghasilkan penghematan *payload* sebesar **97,9%** dan penurunan latensi rata-rata sebesar **77,9%**. Demikian pula pada pencarian server-side `?q=Python`, klien hanya menerima **5,08 KB** (menghemat **98,0%** dibanding menarik seluruh 1.000 baris untuk disaring di perangkat mobile) sekaligus tetap menerima metadata jumlah total kecocokan (`X-Total-Count: 99`).

### 3.2 Evaluasi HTTP Connection Pooling
Hasil pengujian 50 permintaan sekuensial antara mode *Unpooled* dan *Persistent* `http.Client` (*keep-alive*) ditunjukkan pada **Tabel 2** dan **Gambar 2(a)**.

**Tabel 2.** Perbandingan Performa 50 Permintaan HTTP Sekuensial (*Unpooled* vs *Persistent Client*)

| Mode Koneksi HTTP | Jumlah Permintaan | Mean Latency (ms) | P95 Latency (ms) | Total Waktu (ms) | Peningkatan Kecepatan |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Unpooled** (Soket Baru / Request) | 50 | 23,22 ms | 32,70 ms | 1.161,24 ms | Baseline |
| **Persistent `http.Client`** (*Keep-Alive*) | 50 | **6,97 ms** | **8,53 ms** | **348,74 ms** | **70,0% (3,33× lebih cepat)** |

Pemanfaatan ulang koneksi TCP menghilangkan *overhead* *three-way handshake* yang berulang pada setiap permintaan, menurunkan total waktu penyelesaian 50 permintaan dari 1.161,24 ms menjadi 348,74 ms (**70,0% lebih cepat** atau **3,33×** *speedup*) dan menekan latensi P95 dari 32,70 ms menjadi 8,53 ms. Pada jaringan seluler nyata (4G/5G dengan TLS *handshake*), penghematan dari *connection pooling* ini akan menjadi jauh lebih signifikan.

### 3.3 Evaluasi Debounced Server-Side Search
**Tabel 3** dan **Gambar 2(b)** memperlihatkan reduksi jumlah permintaan HTTP ketika pengguna mengetik kata kunci pencarian dengan jendela *debounce* `320 ms` (asumsi kecepatan ketik normal mobile 100–150 ms/karakter).

**Tabel 3.** Analisis Reduksi Jumlah Permintaan HTTP Pencarian Menggunakan *Debounce* `320 ms`

| Kata Kunci Kueri | Panjang Karakter | Tanpa *Debounce* | Dengan *Debounce* `320 ms` | Reduksi Permintaan |
| :--- | :---: | :---: | :---: | :---: |
| `"SQL"` | 3 | 3 req | 1 req | **66,7%** |
| `"Python"` | 6 | 6 req | 1 req | **83,3%** |
| `"Kubernetes"` | 10 | 10 req | 1 req | **90,0%** |
| `"Backend Dev"` | 11 | 11 req | 1 req | **90,9%** |

![Perbandingan Connection Pooling dan Debounced Search](figures/fig_02_pooling_debounce_comparison.png)  
**Gambar 2.** (a) Perbandingan latensi *Mean* dan *P95* pada uji *HTTP Connection Pooling* (50 permintaan) dan (b) reduksi jumlah permintaan HTTP pada fitur pencarian dengan *debounce* `320 ms`.

Mekanisme *debounce* `320 ms` menekan lalu lintas pencarian hingga **90,9%**, menghemat kuota data dan baterai perangkat mobile, sekaligus menjaga beban kueri basis data pada backend tetap rendah.

### 3.4 Verifikasi Kualitas Kode, Responsivitas UI, dan Build Rilis
Untuk memastikan optimasi jaringan tidak merusak stabilitas fungsional maupun tata letak antarmuka, dijalankan rangkaian pengujian otomatis sebagaimana dirangkum pada **Tabel 4**.

**Tabel 4.** Ringkasan Verifikasi Kualitas Aplikasi Mobile Flutter dan Backend

| Kategori Pengujian | Cakupan Verifikasi | Hasil |
| :--- | :--- | :---: |
| **Static Analysis (`flutter analyze`)** | Lint, tipe data, *null-safety*, *unused imports* | **0 issue** |
| **Model Unit Test (`models_test.dart`)** | Parsing JSON seluruh model & kalkulasi `PaginatedResult.hasMore` | **5/5 Lulus** |
| **Mock API Unit Test (`api_service_test.dart`)** | `MockClient` untuk login 200/422, token `401`, validasi URL, `q`/`skip`/`limit` + `X-Total-Count` | **7/7 Lulus** |
| **Widget & Responsive Test (`widget_test.dart`)** | Render layar autentikasi, portal, *skeleton loading*, dan uji layar sempit `360×740 px` | **10/10 Lulus (0 overflow)** |
| **Backend Pytest (`test_hardening_pytest.py`)** | Kontrak pagination `skip`/`limit`, pencarian `?q=`, dan akurasi header `X-Total-Count` | **13/13 Lulus** |
| **Kompilasi Rilis (`flutter build apk --release`)** | Build produksi Android dengan *tree-shaking* aset ikon (reduksi 99,3%) | **Berhasil (`48,9 MB`)** |

### 3.5 Keterbatasan Penelitian
Secara objektif, terdapat tiga keterbatasan pada pengujian ini yang perlu dicatat untuk pengembangan lanjutan:
1. Benchmark latensi dijalankan pada jaringan lokal (*localhost*) untuk mengisolasi pengaruh *jitter* jaringan operator seluler; pengujian lanjutan di lingkungan 4G/5G dengan HTTPS/TLS akan melengkapi gambaran kinerja di dunia nyata.
2. Paginasi yang diterapkan menggunakan pendekatan *offset-based* (`skip`/`limit`) yang sangat efisien hingga puluhan ribu baris, namun untuk skala data ekstrem ($> 100.000$ baris) disarankan migrasi ke *keyset/cursor-based pagination* agar performa kueri basis data tetap konstan.
3. Belum diterapkan mekanisme *offline-first local caching* (misalnya berbasis SQLite lokal/Hive) untuk menyajikan data saat perangkat kehilangan koneksi internet sepenuhnya.

---

## 4. Kesimpulan

Penelitian ini berhasil merancang, mengimplementasikan, dan mengevaluasi optimasi pengambilan data pada aplikasi mobile Flutter berbasis REST API FastAPI melalui integrasi *persistent injectable* `http.Client`, *server-side pagination* (`skip`/`limit` + `X-Total-Count`), *debounced server-side search* (`320 ms`), dan *skeleton loading*. Hasil pengujian empiris membuktikan penghematan ukuran *payload* hingga **97,9%** dan penurunan latensi rata-rata sebesar **77,9%** pada dataset $N = 1.000$, percepatan 50 permintaan sekuensial sebesar **70,0%** (3,33×) melalui *connection pooling*, serta pengurangan permintaan pencarian hingga **90,9%**. Implementasi juga terverifikasi secara menyeluruh dengan `0 issue` pada analisis statis, **22/22** pengujian otomatis Flutter dan **13/13** pengujian backend lulus, bebas *layout overflow* pada layar sempit `360×740 px`, serta berhasil dikompilasi ke APK rilis Android. Pengembangan berikutnya direkomendasikan mengarah pada *cursor-based pagination*, *offline caching*, dan pengujian latensi pada jaringan seluler produksi.

---

## Daftar Pustaka

[1] Google LLC, "Flutter Architectural Overview," *Flutter Documentation*, 2024. [Online]. Available: https://docs.flutter.dev/resources/architectural-overview  
[2] E. Windmill, *Flutter in Action*. Shelter Island, NY, USA: Manning Publications, 2020.  
[3] S. Xanthopoulos and S. Xinogalos, "A comparative analysis of cross-platform development approaches for mobile applications," in *Proc. 6th Balkan Conf. Informatics (BCI)*, Thessaloniki, Greece, pp. 213–220, 2013.  
[4] A. Biørn-Hansen, T. A. Majchrzak, and T.-M. Grønli, "Progressive Web Apps: The possible web-native unifier for mobile development," in *Proc. 13th Int. Conf. Web Information Systems and Technologies (WEBIST)*, pp. 344–351, 2017.  
[5] M. Masse, *REST API Design Rulebook: Designing Consistent RESTful Web Service Interfaces*. Sebastopol, CA, USA: O'Reilly Media, 2011.  
[6] L. Richardson and M. Amundsen, *RESTful Web APIs*. Sebastopol, CA, USA: O'Reilly Media, 2013.  
[7] R. Fielding, M. Nottingham, and J. Reschke, "HTTP/1.1," *IETF RFC 9112*, Jun. 2022. [Online]. Available: https://datatracker.ietf.org/doc/html/rfc9112  
[8] Dart Team, "Package `http` — A composable, multi-platform, Future-based API for HTTP requests," *pub.dev*, 2024. [Online]. Available: https://pub.dev/packages/http  
[9] I. Grigorik, *High Performance Browser Networking: What Every Web Developer Should Know About Networking and Web Performance*. Sebastopol, CA, USA: O'Reilly Media, 2013.  
[10] B. Billman, "Perceived Performance and Skeleton Screens in Mobile User Interfaces," *Nielsen Norman Group UX Research*, 2020.  
[11] S. Ramírez, "FastAPI Framework — High Performance Python Web Framework," *FastAPI Documentation*, 2024. [Online]. Available: https://fastapi.tiangolo.com/  
[12] M. Bayer, "SQLAlchemy 2.0 — The Database Toolkit for Python," *SQLAlchemy Documentation*, 2024. [Online]. Available: https://docs.sqlalchemy.org/
