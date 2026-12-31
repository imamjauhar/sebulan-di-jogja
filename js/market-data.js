// Prices of 50 foods at two city markets on one day, read from the City of Yogyakarta's
// food price page. Rupiah for the unit given.

/**
 * Market prices and the search over them.
 */
export class MarketData {
  static DATE = "2026-12-31";

  static MARKETS = {
    beringharjo: "Pasar Beringharjo",
    prawirotaman: "Pasar Prawirotaman",
  };

  /**
   * One row per food: id, Indonesian name, English name, unit, price at Beringharjo,
   * price at Prawirotaman.
   */
  static ROWS = [
    ["rice-c4", "Beras C4 (medium)", "Rice, C4, medium", "kg", 13500, 15300],
    ["rice-ir64", "Beras IR 64 (medium)", "Rice, IR 64, medium", "kg", 13000, 16000],
    ["rice-sphp", "Beras SPHP Bulog", "Rice, government SPHP", "kg", 12500, 12000],
    ["rice-delanggu", "Beras Delanggu (premium)", "Rice, Delanggu, premium", "kg", 15000, 14600],
    ["rice-mentik", "Beras Mentik Wangi (premium)", "Rice, Mentik Wangi, premium", "kg", 14900, 15600],
    ["rice-angsa", "Beras Cap Angsa (khusus)", "Rice, Cap Angsa, special", "kg", 20000, 20000],
    ["eggs", "Telur ayam ras", "Chicken eggs", "kg", 29000, 28000],
    ["eggs-kampung", "Telur ayam kampung", "Free-range chicken eggs", "kg", 50000, 60000],
    ["chicken", "Daging ayam ras", "Chicken, broiler", "kg", 38000, 34000],
    ["chicken-kampung", "Ayam kampung utuh", "Free-range chicken, whole", "bird", 105000, 125000],
    ["beef-hind", "Daging sapi paha belakang", "Beef, hind leg", "kg", 153333, 155000],
    ["beef-fore", "Daging sapi paha depan", "Beef, foreleg", "kg", 150000, 155000],
    ["beef-brisket", "Daging sapi sandung lamur", "Beef, brisket", "kg", 105000, 100000],
    ["beef-trim", "Daging sapi tetelan", "Beef, trimmings", "kg", 90000, 75000],
    ["tofu", "Tahu putih", "Tofu", "kg", 13000, 12000],
    ["tempeh", "Tempe bungkus", "Tempeh", "kg", 15000, 15000],
    ["milkfish", "Ikan bandeng", "Milkfish", "kg", 45000, 36000],
    ["tuna", "Ikan tongkol", "Mackerel tuna", "kg", 46000, 35000],
    ["anchovies", "Ikan teri", "Anchovies", "kg", 40000, 55000],
    ["shrimp", "Udang basah", "Shrimp", "kg", 80000, 75000],
    ["water-spinach", "Kangkung", "Water spinach", "kg", 7000, 7000],
    ["mustard-greens", "Sawi hijau", "Mustard greens", "kg", 8000, 7000],
    ["long-beans", "Kacang panjang", "Long beans", "kg", 12000, 17000],
    ["cucumber", "Ketimun", "Cucumber", "kg", 6000, 5000],
    ["tomatoes", "Tomat", "Tomatoes", "kg", 23000, 28000],
    ["potatoes", "Kentang", "Potatoes", "kg", 18000, 17000],
    ["cassava", "Ketela pohon", "Cassava", "kg", 7000, 7000],
    ["shallots", "Bawang merah", "Shallots", "kg", 31000, 42000],
    ["garlic-honan", "Bawang putih honan", "Garlic, honan", "kg", 28000, 36000],
    ["garlic-kating", "Bawang putih kating", "Garlic, kating", "kg", 36000, 40000],
    ["onions", "Bawang bombai", "Onions", "kg", 30000, 40000],
    ["chili-birdseye-red", "Cabai rawit merah", "Bird's eye chili, red", "kg", 55000, 65000],
    ["chili-birdseye-green", "Cabai rawit hijau", "Bird's eye chili, green", "kg", 50000, 55000],
    ["chili-curly", "Cabai merah keriting", "Curly red chili", "kg", 55000, 60000],
    ["chili-large", "Cabai merah besar", "Large red chili", "kg", 75000, 80000],
    ["bananas", "Pisang lokal", "Bananas", "kg", 17000, 17000],
    ["oranges", "Jeruk lokal", "Oranges", "kg", 25000, 25000],
    ["oil-minyakita", "Minyakita", "Cooking oil, Minyakita", "liter", 15700, 15700],
    ["oil-premium", "Minyak goreng kemasan premium", "Cooking oil, premium bottle", "liter", 20000, 23000],
    ["oil-bulk", "Minyak goreng curah", "Cooking oil, bulk", "liter", 19000, 19500],
    ["sugar", "Gula pasir", "Sugar", "kg", 17500, 20000],
    ["sugar-packed", "Gula pasir kemasan", "Sugar, packed", "kg", 17500, 20000],
    ["flour", "Tepung terigu", "Wheat flour", "kg", 12000, 12000],
    ["salt", "Garam halus", "Salt, fine", "kg", 12000, 12000],
    ["noodles", "Mie instan", "Instant noodles", "pack", 3000, 3000],
    ["condensed-milk", "Susu kental manis", "Condensed milk, 370 g", "can", 12500, 12500],
    ["mung-beans", "Kacang hijau", "Mung beans", "kg", 26000, 26000],
    ["peanuts", "Kacang tanah", "Peanuts", "kg", 41000, 40000],
    ["soybeans-local", "Kedelai lokal", "Soybeans, local", "kg", 13000, 12000],
    ["soybeans-imported", "Kedelai impor", "Soybeans, imported", "kg", 12000, 12000],
  ];

  /**
   * Every food as an object.
   *
   * :return: Rows with id, indonesian, english, unit and a price for each market.
   */
  static items() {
    return MarketData.ROWS.map(([id, indonesian, english, unit, beringharjo, prawirotaman]) => (
      {id, indonesian, english, unit, prices: {beringharjo, prawirotaman}}
    ));
  }

  /**
   * Find one food by its id.
   *
   * :param id: A food id, such as "eggs".
   * :return: The food, or undefined.
   */
  static item(id) {
    return MarketData.items().find((item) => item.id === id);
  }

  /**
   * List every food id, for schemas that accept only real ids.
   *
   * :return: The ids.
   */
  static ids() {
    return MarketData.ROWS.map((row) => row[0]);
  }

  /**
   * Search foods by any words of their Indonesian or English name.
   *
   * :param query: What the visitor typed. Empty finds everything.
   * :return: The foods whose names hold every word.
   */
  static search(query) {
    const words = String(query || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    return MarketData.items().filter((item) => {
      const text = `${item.id} ${item.indonesian} ${item.english}`.toLowerCase();
      return words.every((word) => text.includes(word) || text.includes(word.replace(/(es|s)$/, "")));
    });
  }
}
