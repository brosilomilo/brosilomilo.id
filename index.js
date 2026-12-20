<!doctype html>
<html lang="id" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>brosilomilo.id — Try Out TKA, SNBT &amp; CPNS</title>
  <meta name="description" content="Latihan dan simulasi try out mandiri untuk TKA, SNBT, dan CPNS. Lengkap dengan timer, skor, dan pembahasan Papan Tulis AI.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23BC5858'/%3E%3Ctext x='16' y='23' font-size='20' font-weight='800' text-anchor='middle' fill='white' font-family='sans-serif'%3Eb%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="style.css">
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js" defer></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js" defer></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js" defer></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-functions-compat.js" defer></script>
  <script src="firebase-config.js" defer></script>
  <script src="fb.js" defer></script>
  <script src="app.js" defer></script>
</head>
<body>

  <!-- Navbar (disembunyikan otomatis saat mengerjakan soal) -->
  <header class="nav" id="siteNav">
    <div class="wrap">
      <!-- Logo: ganti isi <a> ini dengan <img src="logo.png" alt="brosilomilo.id"> jika sudah punya gambar logo -->
      <a class="logo" href="#/" data-action="home" aria-label="brosilomilo.id, ke beranda">brosilomilo<span>.id</span></a>
      <nav class="menu" id="mainMenu" aria-label="Menu utama">
        <ul>
          <li><a href="#/daftar" data-nav="daftar">Daftar</a></li>
          <li><a href="#/premium" data-nav="premium">Premium</a></li>
          <li><a href="#/tryout" data-nav="tryout">TryOut</a></li>
          <li class="dd" data-nav="latihan">
            <button class="dd-btn" type="button" data-action="dd" aria-expanded="false" aria-haspopup="true">Latihan <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></button>
            <ul class="dd-menu"><li><a href="#/latihan/TKA">TKA</a></li><li><a href="#/latihan/SNBT">SNBT</a></li></ul>
          </li>
          <li class="dd" data-nav="panduan">
            <button class="dd-btn" type="button" data-action="dd" aria-expanded="false" aria-haspopup="true">Panduan <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></button>
            <ul class="dd-menu"><li><a href="#/panduan/TKA">TKA</a></li><li><a href="#/panduan/SNBT">SNBT</a></li></ul>
          </li>
          <li><a href="#/paket" data-nav="paket">Paket Belajar</a></li>
          <li><a href="#/milo" data-nav="milo" class="nav-milo">Ngobrol Milo.ai</a></li>
        </ul>
      </nav>
      <div class="nav-r">
        <button class="theme-btn" type="button" data-action="theme" aria-label="Ganti mode tampilan"></button>
        <button class="burger" type="button" data-action="menu" aria-expanded="false" aria-controls="mainMenu" aria-label="Buka menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      </div>
    </div>
  </header>

  <!-- ============ BERANDA ============ -->
  <div id="view-home">
    <main>
      <section class="hero2">
        <div class="sym" aria-hidden="true"><i style="--x:4%;--y:12%;--d:9s;--s:1.8rem">π</i><i style="--x:42%;--y:6%;--d:11s;--s:1.5rem">√x</i><i style="--x:88%;--y:10%;--d:8s;--s:1.7rem">Σ</i><i style="--x:10%;--y:70%;--d:12s;--s:1.6rem">x²</i><i style="--x:50%;--y:84%;--d:9s;--s:1.4rem">%</i><i style="--x:92%;--y:72%;--d:10s;--s:1.8rem">Δ</i><i style="--x:70%;--y:40%;--d:13s;--s:1.3rem">A+</i><i style="--x:24%;--y:38%;--d:11s;--s:1.5rem">∞</i></div>
        <div class="wrap hero2-in">
          <div>
            <h1>Latihan soal tanpa ribet, <em>skor langsung keluar.</em></h1>
            <p>Simulasi try out dengan timer sungguhan, skor sistem IRT tanpa nilai minus, dan penjelasan langkah demi langkah di Papan Tulis AI.</p>
            <div class="hero-cta2"><button class="btn btn-primary" type="button" data-action="scroll" data-t="jalur">Mulai try out gratis</button></div>
          </div>
          <div class="demo card" aria-hidden="true">
            <div class="demo-top"><span class="chip">TKA · Matematika</span><span class="chip warn">Timer berjalan</span></div>
            <div class="tbar"><i></i></div>
            <p class="demo-q">Jika 2x + 5 = 17, maka nilai x adalah ...</p>
            <div class="dopt"><b>A</b>4</div>
            <div class="dopt"><b>B</b>5</div>
            <div class="dopt c"><b>C</b>6<svg class="cur" viewBox="0 0 20 20" width="22" height="22"><path d="M3 2l14 7-6 2-2 6z" fill="currentColor" stroke="var(--bg)" stroke-width="1.2" stroke-linejoin="round"/></svg></div>
            <div class="dopt"><b>D</b>7</div>
            <div class="demo-score">✓ Benar · skor langsung dihitung</div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <h2>Belajarnya enak, hasilnya jelas</h2>
          <p class="sub">Tiga hal yang kamu dapat di setiap try out.</p>
          <div class="grid grid-3">
            <div class="card feat"><h3>Pembahasan langkah demi langkah</h3><p>Tiap soal dijelaskan di Papan Tulis AI: rumus, coretan, sampai kesimpulan. Kamu paham caranya, bukan cuma kuncinya.</p></div>
            <div class="card feat"><h3>Skor sistem IRT</h3><p>TKA 200–800 dan SNBT 200–1000. Soal yang lebih sulit bernilai lebih tinggi, dan jawaban salah tidak mengurangi skor.</p></div>
            <div class="card feat"><h3>Timer dan navigasi nomor</h3><p>Rasa ujian sungguhan: hitung mundur, tanda ragu-ragu, dan lompat ke nomor mana pun kapan saja.</p></div>
          </div>
        </div>
      </section>

      <section class="section" id="jalur">
        <div class="wrap">
          <h2>Mau latihan apa dulu?</h2>
          <p class="sub">Pilih jalur, lalu tentukan subtes yang mau dikerjakan. Gratis, tanpa daftar.</p>
          <div id="resumeBox"></div>
          <p class="loading" id="loadingMsg">Memuat bank soal…</p>
          <div class="card err-box" id="loadError" role="alert" hidden></div>
          <div class="grid grid-3" id="jalurGrid"></div>
          <div id="riwayatBox"></div>
        </div>
      </section>

      <section class="section" id="harga">
        <div class="wrap">
          <h2>Premium</h2>
          <p class="sub">Mulai gratis, upgrade kapan saja kalau kamu butuh pembahasan lengkap.</p>
          <div class="harga-mount"></div>
          <p class="note" style="margin-top:6px"><a href="#/premium" style="color:var(--accent);font-weight:600">Lihat halaman Premium</a></p>
        </div>
      </section>
    </main>

    <footer class="foot">
      <div class="wrap">© <span id="year"></span> brosilomilo.id · Versi demo front-end</div>
    </footer>
  </div>

  <!-- ============ HALAMAN LAIN (router hash, diisi app.js) ============ -->
  <div id="view-page" hidden></div>

  <!-- ============ PENGERJAAN SOAL (diisi app.js) ============ -->
  <div id="view-exam" hidden></div>

  <!-- ============ HASIL & PEMBAHASAN (diisi app.js) ============ -->
  <div id="view-result" hidden></div>

  <!-- Modal pilih subtes & Papan Tulis AI (diisi app.js) -->
  <div id="portal"></div>

  <!-- Toast -->
  <div id="toast" role="status" aria-live="polite"></div>

</body>
</html>
