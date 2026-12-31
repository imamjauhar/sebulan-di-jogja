# The data

Every figure was read from its source page on 31 December 2026 and typed into
`js/cost-data.js` or `js/market-data.js`. Amounts are in rupiah.

| Figure | Source | Describes |
| --- | --- | --- |
| Average student's month, shares, price of a meal | [SBHM 2024, UPN Veteran Yogyakarta with Bank Indonesia, as reported by detikJogja](https://www.detik.com/jogja/kota-pelajar/d-7773444/biaya-hidup-mahasiswa-jogja-tembus-rp-2-9-juta-paling-boros-buat-makan) | 26 March to 22 April 2024, 2,000 students |
| Food spending per person by regency | [BPS DI Yogyakarta](https://yogyakarta.bps.go.id/id/statistics-table/2/NTU2IzI=/rata-rata-pengeluaran-per-kapita-makanan-sebulan-menurut-kabupaten-kota.html) | 2025 |
| Non-food spending per person by regency | [BPS DI Yogyakarta](https://yogyakarta.bps.go.id/id/statistics-table/2/NTU3IzI=/rata-rata-pengeluaran-per-kapita-non-makanan-sebulan-menurut-kabupaten-kota-di-d-i-yogyakarta-rupiah.html) | 2025 |
| Spending by kind of goods, urban and rural | [BPS DI Yogyakarta](https://yogyakarta.bps.go.id/id/statistics-table/3/VTJaSFFtWklXVnBYZVdSREwyczJlbm93UWpVM1FUMDkjMw==/rata-rata-pengeluaran-per-kapita-sebulan-menurut-kelompok-komoditas-dan-klasifikasi-desa-di-provinsi-di-yogyakarta--rupiah---2025.html?year=2025) | 2025 |
| Minimum wages | [Government of DI Yogyakarta](https://jogjaprov.go.id/berita/umk-2027-gunungkidul-alami-kenaikan-tertinggi) | From 1 January 2027 |
| Trans Jogja fares | [Transport Agency of DI Yogyakarta](https://dishub.jogjaprov.go.id/index.php/bidang-angkutan/trans-jogja-dan-si-bulan-hadirkan-layanan-bus-sekolah-gratis-di-jalur-14-dukung-mobilitas-pelajar-diy) | Cashless, published 2 March 2026 |
| Electricity tariffs | [PLN tariffs as reported by Medcom.id](https://www.medcom.id/properti/news-properti/Gbm02QPN-tarif-listrik-januari-2027-belum-diumumkan-ini-daftar-harga-per-kwh) | October to December 2026 |
| Dormitory rents | [UGM Residence](https://residence.ugm.ac.id/id/asrama/) | Starting prices |
| Food prices | [City of Yogyakarta](https://hargapangan.jogjakota.go.id/) | 31 December 2026, two markets |

## Choices worth knowing

- The 2026 wages of Bantul, Gunungkidul and Yogyakarta City are worked out from the 2027
  wage and the rise in rupiah that the province announced. The percentages match.
- BPS prints two non-food averages for the whole province in 2025, Rp1,010,683 in the table
  by regency and Rp1,076,928 in the table by kind of goods. The site shows neither total.
- The city prints beef, hind leg, at Beringharjo as Rp153,333.3. The site uses Rp153,333.
- The survey gives shares, not a number of meals. The planner's start uses 1.5 bought meals
  a day at the survey's average price, which is within 1% of its food share, and puts the
  rest of the average under "Everything else".
- A month is 30 days, and 52/12 weeks.

## Updating

1. Open each source, change the values and set `period`, `published`, `CHECKED` and the
   market `DATE`.
2. Change the dates written in `index.html` and in the `find_market_prices` description.
3. Run `node --test "tests/*.test.mjs"`. The tests with 2025, 2026 and 2027 totals need the
   new printed totals.
