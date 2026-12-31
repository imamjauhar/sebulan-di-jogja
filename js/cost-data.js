// The site's facts about living costs in Yogyakarta, each with the source it was read
// from. The page and the agents both read this file, so a number appears in one place.
// To update it, change the value, its source date and CHECKED. See DATA.md.

/**
 * Published figures on spending, wages, fares, tariffs and dormitory rents.
 */
export class CostData {
  /**
   * The day every figure below was last read from its source.
   */
  static CHECKED = "2026-12-31";

  /**
   * Where each figure comes from. "period" is what the figure describes, and
   * "published" is when the source page was published or last updated.
   */
  static SOURCES = {
    survey: {
      name: "Student Cost of Living Survey (SBHM) 2024, UPN Veteran Yogyakarta with Bank Indonesia",
      url: "https://www.detik.com/jogja/kota-pelajar/d-7773444/biaya-hidup-mahasiswa-jogja-tembus-rp-2-9-juta-paling-boros-buat-makan",
      period: "26 March to 22 April 2024",
      published: "11 February 2025",
      note: "As reported by detikJogja. 2,000 students on 43 campuses, sampling error 2.23%.",
    },
    food: {
      name: "BPS DI Yogyakarta, average food spending per person per month by regency",
      url: "https://yogyakarta.bps.go.id/id/statistics-table/2/NTU2IzI=/rata-rata-pengeluaran-per-kapita-makanan-sebulan-menurut-kabupaten-kota.html",
      period: "2025 (Susenas household survey)",
      published: "14 May 2026",
    },
    nonFood: {
      name: "BPS DI Yogyakarta, average non-food spending per person per month by regency",
      url: "https://yogyakarta.bps.go.id/id/statistics-table/2/NTU3IzI=/rata-rata-pengeluaran-per-kapita-non-makanan-sebulan-menurut-kabupaten-kota-di-d-i-yogyakarta-rupiah.html",
      period: "2025 (Susenas household survey)",
      published: "23 May 2026",
    },
    groups: {
      name: "BPS DI Yogyakarta, average spending per person per month by kind of goods, urban and rural",
      url: "https://yogyakarta.bps.go.id/id/statistics-table/3/VTJaSFFtWklXVnBYZVdSREwyczJlbm93UWpVM1FUMDkjMw==/rata-rata-pengeluaran-per-kapita-sebulan-menurut-kelompok-komoditas-dan-klasifikasi-desa-di-provinsi-di-yogyakarta--rupiah---2025.html?year=2025",
      period: "2025 (Susenas household survey)",
      published: "2 January 2026",
    },
    wages: {
      name: "Government of DI Yogyakarta, minimum wages 2027 (Governor's Decree 397/2026)",
      url: "https://jogjaprov.go.id/berita/umk-2027-gunungkidul-alami-kenaikan-tertinggi",
      period: "From 1 January 2027",
      published: "24 November 2026",
    },
    bus: {
      name: "Transport Agency of DI Yogyakarta, Trans Jogja fares",
      url: "https://dishub.jogjaprov.go.id/index.php/bidang-angkutan/trans-jogja-dan-si-bulan-hadirkan-layanan-bus-sekolah-gratis-di-jalur-14-dukung-mobilitas-pelajar-diy",
      period: "2026",
      published: "2 March 2026",
      note: "Cashless fares, one ride.",
    },
    electricity: {
      name: "PLN electricity tariffs, fourth quarter of 2026",
      url: "https://www.medcom.id/properti/news-properti/Gbm02QPN-tarif-listrik-januari-2027-belum-diumumkan-ini-daftar-harga-per-kwh",
      period: "October to December 2026",
      published: "30 December 2026",
      note: "As reported by Medcom.id. The January 2027 tariff was not announced yet.",
    },
    dorms: {
      name: "UGM Residence, student dormitories of Universitas Gadjah Mada",
      url: "https://residence.ugm.ac.id/id/asrama/",
      period: "Listed prices, read 31 December 2026",
      published: "",
      note: "Starting price per month. For UGM students only, and each dormitory takes men or women.",
    },
    market: {
      name: "City of Yogyakarta, food prices by market",
      url: "https://hargapangan.jogjakota.go.id/",
      period: "31 December 2026",
      published: "31 December 2026",
      note: "Pasar Beringharjo and Pasar Prawirotaman.",
    },
  };

  /**
   * The province's five regencies. Money is in rupiah: food and nonFood are BPS averages
   * per person per month in 2025, and wage2026 and wage2027 are monthly minimum wages.
   */
  static AREAS = [
    {id: "kota", name: "Yogyakarta City", food: 789154, nonFood: 1414383, wage2026: 2827593, wage2027: 3015487},
    {id: "sleman", name: "Sleman", food: 935018, nonFood: 1297885, wage2026: 2624387, wage2027: 2834658},
    {id: "bantul", name: "Bantul", food: 717372, nonFood: 976665, wage2026: 2509001, wage2027: 2727000},
    {id: "kulon-progo", name: "Kulon Progo", food: 516848, nonFood: 616794, wage2026: 2504520, wage2027: 2726300},
    {id: "gunungkidul", name: "Gunungkidul", food: 684320, nonFood: 574939, wage2026: 2468378, wage2027: 2726000},
  ];

  /**
   * The provincial minimum wage for 2027, in rupiah per month.
   */
  static PROVINCE_WAGE_2027 = 2725000;

  /**
   * The 2024 student survey. Shares are percentages of the monthly average.
   */
  static SURVEY = {
    average: 2966514,
    average2020: 2917264,
    shares: {
      "Food and drink": 26,
      "Lifestyle": 23,
      "Rent": 22,
      "Everything else (transport, phone and internet, health, leisure and more)": 29,
    },
    meal: {average: 17000, lowest: 5000, highest: 35000},
  };

  /**
   * Average spending per person per month in the whole province, in rupiah, by kind of
   * goods: urban, rural and both together.
   */
  static GROUPS = [
    {name: "Prepared food and drinks", kind: "food", urban: 327467, rural: 192999, all: 295103},
    {name: "Cereals", kind: "food", urban: 71908, rural: 82029, all: 74344},
    {name: "Vegetables", kind: "food", urban: 60557, rural: 62294, all: 60975},
    {name: "Cigarettes", kind: "food", urban: 59319, rural: 62600, all: 60109},
    {name: "Fruit", kind: "food", urban: 64845, rural: 41521, all: 59231},
    {name: "Eggs and milk", kind: "food", urban: 52510, rural: 35938, all: 48521},
    {name: "Meat", kind: "food", urban: 42303, rural: 29995, all: 39341},
    {name: "Fish and seafood", kind: "food", urban: 30848, rural: 23876, all: 29170},
    {name: "Coffee, tea and sugar", kind: "food", urban: 24107, rural: 28338, all: 25125},
    {name: "Beans and nuts", kind: "food", urban: 18868, rural: 22931, all: 19846},
    {name: "Oil and coconut", kind: "food", urban: 18031, rural: 25215, all: 19760},
    {name: "Spices", kind: "food", urban: 14436, rural: 14080, all: 14350},
    {name: "Other food", kind: "food", urban: 12764, rural: 13313, all: 12896},
    {name: "Tubers", kind: "food", urban: 7722, rural: 6851, all: 7512},
    {name: "Housing and household facilities", kind: "non-food", urban: 528852, rural: 300172, all: 473813},
    {name: "Goods and services", kind: "non-food", urban: 356320, rural: 176120, all: 312949},
    {name: "Durable goods", kind: "non-food", urban: 136907, rural: 56723, all: 117608},
    {name: "Taxes and insurance", kind: "non-food", urban: 97050, rural: 57192, all: 87457},
    {name: "Parties and ceremonies", kind: "non-food", urban: 54936, rural: 8349, all: 43724},
    {name: "Clothing and shoes", kind: "non-food", urban: 46783, rural: 24319, all: 41376},
  ];

  /**
   * Trans Jogja fares for one ride, paid without cash, in rupiah.
   */
  static BUS = {
    general: {name: "General", fare: 3500},
    student: {name: "Students and certain groups", fare: 2700},
  };

  /**
   * Household electricity tariffs in rupiah per kWh, by connection size.
   */
  static ELECTRICITY = {
    "900": {name: "900 VA, not subsidized", perKwh: 1352},
    "1300": {name: "1,300 to 2,200 VA", perKwh: 1444.7},
    "3500": {name: "3,500 to 5,500 VA", perKwh: 1699.53},
  };

  /**
   * UGM dormitories with their starting price per month, in rupiah.
   */
  static DORMS = [
    {name: "Darmaputera Baciro", residents: "men", area: "Yogyakarta City", from: 420000},
    {name: "Darmaputera Karanggayam", residents: "men", area: "Sleman", from: 440000},
    {name: "Ratnaningsih Sagan", residents: "women", area: "Yogyakarta City", from: 450000},
    {name: "Darmaputera Santren", residents: "men", area: "Sleman", from: 550000},
    {name: "Ratnaningsih Kinanti 2 and 3", residents: "women", area: "Sleman", from: 600000},
    {name: "Ratnaningsih Bulaksumur", residents: "women", area: "Sleman", from: 630000},
    {name: "Ratnaningsih Sendowo", residents: "women", area: "Sleman", from: 800000},
    {name: "Ratnaningsih Kinanti 1", residents: "women", area: "Sleman", from: 825000},
  ];

  /**
   * Find an area by its id.
   *
   * :param id: An area id, such as "sleman".
   * :return: The area, or undefined.
   */
  static area(id) {
    return CostData.AREAS.find((area) => area.id === id);
  }

  /**
   * Format an amount the way the page shows it.
   *
   * :param amount: Rupiah, as a number.
   * :return: Text such as "Rp2,966,514".
   */
  static rupiah(amount) {
    return "Rp" + Math.round(amount).toLocaleString("en-US");
  }

  /**
   * Give a source in the form the agents get it.
   *
   * :param key: A key of SOURCES.
   * :return: The source's name, link, period and note.
   */
  static source(key) {
    return {...CostData.SOURCES[key], checked: CostData.CHECKED};
  }
}
