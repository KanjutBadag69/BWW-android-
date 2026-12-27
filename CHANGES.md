# Perubahan untuk versi Android (browser / WebView)

- Hapus duplikat: img/pictures/pictures/ (identik dengan img/pictures/)
- Hapus movies/walking_video (1).webm (identik dengan walking_video.webm)
- Ganti nama movies/climbing video.webm -> movies/climbing_video.webm
  dan perbarui event Play Movie di Map020.json dan Map049.json
- Tambah movies/*.mp4 untuk semua video. Game memakai .mp4 di perangkat mobile
  (Utils.isMobileDevice), jadi tanpa file ini video tidak tampil di Android.
- Tambah js/plugins/TouchControls.js: D-pad (ikon panah), X (batal/menu), DASH (lari), OK.
  Gaya mengikuti skin jendela game (#2A252B, border putih) dan font GameFont.
  Ditambahkan ke js/plugins.js. Hanya muncul di perangkat sentuh.

Belum diubah (menunggu konfirmasi):
- Format .m4a audio (ogg dipakai di Android)
- Aset yang tidak terpanggil dari data/js (lihat unused_assets_audit.csv)

## Orientasi landscape
- index.html: meta screen-orientation = landscape
- js/plugins/ForceLandscape.js: minta kunci landscape saat sentuhan pertama
  (lewat fullscreen, karena Android membutuhkannya), dan tampilkan layar
  "Putar HP Anda ke mode landscape" saat HP dipegang tegak.
  Ditambahkan ke js/plugins.js.
- manifest.json: "orientation": "landscape", "display": "fullscreen".
  Berlaku saat game dipasang ke layar utama (Add to home screen) dari Chrome.
  index.html memuat manifest.json.
- TouchControls.js (tata letak untuk jempol): ukuran tombol mengikuti tinggi layar
  (56-84px), area sentuh diperluas 10px di sekelilingnya, tombol OK besar di posisi
  jempol kanan, X dan DASH di dekatnya, dan getaran singkat saat ditekan.

## Pembersihan (versi ringan)
- Hapus aset yang tidak dipanggil dari data/js (lihat unused_assets_audit.csv).
- Hapus semua .m4a (Android memakai .ogg).
- Hapus semua .webm (Android memakai .mp4).
- Kompres PNG tanpa kehilangan kualitas (optimize + compress_level 9).
- Catatan: file BGM (audio/bgm) hampir seluruhnya dihapus karena data game belum
  memakai musik latar (semua "bgm" di peta dan System.json kosong). Versi asli ada
  di Blind_Witches_Well.zip jika musik akan ditambahkan nanti.

## Layout kontrol (mengikuti screenshot referensi)
- Kiri: D-pad. Kanan atas: DASH (pil). Tengah: MENU (Escape). Kanan bawah: OK (besar).
- Tombol X dihapus; fungsi batal sekarang lewat MENU (Escape juga dipakai untuk batal).

## Tampilan kontrol & ikon (versi ini)
- TouchControls.js: D-pad berbentuk plus (kiri), tombol lari (kanan atas),
  menu (tengah kanan, kirim Esc), dan OK besar (kanan bawah). Warna dari screenshot.
- Ikon aplikasi: icon/icon.png (512), icon/icon-192.png, icon/icon-512.png,
  dan icon/android/ic_launcher_*.png (mdpi sampai xxxhdpi). manifest.json diperbarui.
