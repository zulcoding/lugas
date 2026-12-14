# #451 — Audit read-only release branches (S1)

## Kontrak

Audit membandingkan `refs/heads/release/*` dengan `refs/heads/main` **di repository yang sama**. Git menghitung commit yang reachable dari tip release tetapi tidak reachable dari main (`git rev-list <main>..<tip>`). Patch atau tree yang sama tidak membuktikan ancestry. Jika perbaikan sudah diadaptasi ke main dengan commit berbeda, commit asli tetap dilaporkan bila belum reachable.

| Exit | Ringkasan | Arti |
| ---: | --- | --- |
| `0` | `PASS` | Semua target selesai diperiksa; tidak ada commit unik. Main yang valid tanpa release branch juga bersih. |
| `1` | `FINDINGS` | Semua target selesai diperiksa; setidaknya satu release branch memiliki commit unik. |
| `2` | `ERROR` | Input tidak valid atau pemeriksaan tidak lengkap. Mengalahkan temuan dari target mana pun. |

Baris `PASS` dan `FINDING` untuk branch menyebut label repository, nama branch, full main SHA, full tip SHA, dan jumlah commit unik. `FINDING` juga menyertakan full SHA setiap commit unik. Target tanpa release branch memiliki satu baris `PASS` dengan main SHA dan `releaseBranches=0`. Baris diurutkan berdasarkan label dan nama branch; daftar SHA diurutkan leksikografis. Ringkasan menghitung target yang selesai (`checked`), branch dengan temuan pada target yang selesai (`findings`), dan error (`errors`). Bila salah satu target gagal, detail dari target lain yang selesai tetap berguna, tetapi tidak ada `SUMMARY PASS`. Detail parsial dari target yang gagal tidak diterbitkan.

## Cara menjalankan

Default memeriksa `ther12k=https://github.com/ther12k/lugas.git` dan `zulcoding=https://github.com/zulcoding/lugas.git`:

    bun run scripts/release/audit-release-branches.ts

`--repo <label>=<url-or-path>` dapat diulang dan menggantikan seluruh daftar default. Path relatif dihitung dari direktori pemanggil; alias remote lokal tidak digunakan. URL eksplisit dapat memakai `https://`, `http://`, `git://`, `ssh://`, atau `file://`. Target default tidak memerlukan kredensial. Konfigurasi Git sistem dan global tidak dibaca oleh audit; SSH, bila dipilih secara eksplisit, berjalan noninteraktif dan memerlukan host key yang sudah dipercaya.

    bun run scripts/release/audit-release-branches.ts \
      --repo 'upstream=/absolute/path/to/upstream' \
      --repo 'fork=/absolute/path/to/fork'

Validasi implementasi:

    bun test tests/release/audit-release-branches.test.ts
    git diff --check
    bun run verify

Gunakan verify normal, bukan release-mode verify. Automated tests memakai fixture Git lokal dan tidak memerlukan GitHub. Setelah targeted tests lulus, jalankan smoke default dan catat exit code serta status repository sebelum/sesudah. Exit `1` pada smoke menunjukkan temuan ancestry, bukan dengan sendirinya kegagalan implementasi.

## Batas bukti dan isolasi

- Setiap target memakai bare snapshot sementara. Audit meminta daftar ref langsung dari target, mengambil hanya ref yang relevan tanpa tag, memeriksa bahwa tip yang diterima cocok dengan iklan awal, menolak snapshot shallow, dan memeriksa konektivitas objek sebelum menghitung ancestry. Ref yang hilang atau berubah antara iklan dan fetch dapat menghasilkan `ERROR`.
- Bukti berlaku untuk SHA yang dilaporkan, bukan keadaan remote setelah iklan awal. Branch yang baru dibuat setelah iklan awal dapat luput sampai audit berikutnya. Kedua target punya waktu pengamatan masing-masing; audit bukan transaksi lintas repository.
- Audit tidak memakai working tree, index, HEAD, refs, atau tags pemanggil sebagai state audit dan tidak memperbaruinya. Write Git untuk snapshot hanya terjadi di direktori sementara. Cleanup dicoba saat sukses dan saat error; jika cleanup gagal, hasilnya `ERROR`. Penghentian paksa proses atau host dapat meninggalkan direktori sementara.
- Output error menyebut tahap pemeriksaan yang gagal, tanpa menyalin stderr mentah Git. Error transport, keterbatasan Git/host, atau checkout yang tidak lengkap bukan bukti bahwa branch aman.
- Temuan hanya menyatakan ancestry. Audit tidak menentukan apakah commit sudah superseded, layak diarsipkan, atau harus digabungkan. Disposition tetap owner-only. Tidak ada waiver, pengecualian SHA, perubahan required gate, atau perubahan prosedur release.

## Pemetaan acceptance criteria

Pemetaan berikut menunjukkan cakupan yang dimaksud, bukan hasil eksekusi.

| AC | Cakupan |
| --- | --- |
| AC-01 | Dua target default eksplisit dan main per target; T13/T16 menguji agregasi beberapa repository. Smoke default mengonfirmasi target live. |
| AC-02–03 | T01–T03: tanpa release, fully merged, dan release di belakang main. |
| AC-04–05 | T04–T06: exit `1`, full SHA dan daftar commit, beberapa release branch. |
| AC-06 | T07: tree identik dengan commit berbeda tetap menghasilkan temuan. |
| AC-07 | T06/T16: urutan branch dan label serta output berulang yang identik. |
| AC-08–11 | T09–T12: remote/fetch gagal, main hilang, Git enumeration/rev-list gagal, dan ancestry shallow. |
| AC-12–13 | T13: temuan tetap terlihat tetapi ringkasan `ERROR` dan exit `2`. |
| AC-14–16 | T08/T14/T15: stale tracking ref, state repository pemanggil, dan cleanup saat sukses/gagal. |
| AC-17–19 | Review diff: tidak ada operasi lifecycle release, pengecualian SHA, perubahan gate, atau perubahan prosedur release. |
| AC-20 | Kontrak dan batas bukti di atas memisahkan fakta ancestry dari disposition owner. |

## Bukti validasi

Diisi 2026-12-14 setelah run lokal (implementer GPT-6.2 Sol High, reviewer Astra High).

| Gate | Status dan bukti |
| --- | --- |
| Preflight fork `56eec49` vs upstream `e6c253e` | PASS — tree identik `24a31638d1e9b7d968bded181ace5860569e60a1`, diff kosong. |
| Targeted tests T01–T16 | PASS — 19 pass / 0 fail / 0 skip, fixture lokal tanpa network (timeout per-test 60s, host berbeban). |
| `git diff --check` | PASS — bersih; `bun x tsc --noEmit` exit 0. |
| `bun run verify` normal | INCONCLUSIVE lokal (host berbeban) — bukti CI fork pada PR. |
| Smoke read-only | Exit 1 FINDINGS — ther12k main `e6c253e`: beta4 branches unique=0, `release/beta5-packet-assembly` tip `dd0594d` unique=2 (`3b8e1e7`, `dd0594d`); zulcoding main `56eec49` releaseBranches=0. Repo pemanggil tidak berubah. |
| Independent review | Diisi setelah review: false-green path, isolasi, fixture offline, tidak ada treatment khusus CA-22, dan tidak ada keputusan owner terselubung. |

Scope yang diusulkan: CLI, fixture tests, dan dokumen ini pada branch baru `chore/451-release-branch-audit` di fork `zulcoding/lugas`. Berhenti untuk independent review; tidak ada otorisasi implisit untuk push, merge, publish, atau release.
Catatan scope (review Astra B01): server dapat menyembunyikan ref (`uploadpack.hideRefs`). Target lokal di-cross-check enumerasi ref langsung vs iklan ls-remote, mismatch = ERROR exit 2. Target remote: cakupan audit adalah ref yang terlihat identitas transport; client tidak dapat membuktikan ref tersembunyi server. Subprocess Git ber-timeout 120 detik -> ERROR.
