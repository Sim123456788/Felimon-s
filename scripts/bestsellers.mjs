// Real models carried by the store. Prices are Philippine list prices looked up on 2026-11-26;
// check them against your own supplier before selling. Descriptions are the store's own words.
// "source" records where each price came from. "photo" is a file in public/products.
export const PRICES_CHECKED = "2026-11-26";

// [handle, vendor, name, price, category, art, model, tags, color, family, hex, accent, photo, source, description]
export const BESTSELLERS = [
  ["nike-air-force-1-07", "Nike", "Air Force 1 '07", 5895, "lifestyle", "low", "Air Force 1", [], "White", "White", "#f4f4f1", "#cfcdc6", "air-force-1", "nike.com/ph",
    "The classic court low in clean all-white leather, with a cushioned sole that goes with almost anything."],
  ["nike-dunk-low-retro", "Nike", "Dunk Low Retro", 6295, "lifestyle", "low", "Dunk Low", [], "White / Green", "Green", "#275c43", "#f4f4f1", "dunk-low", "zalora.com.ph",
    "An 80s basketball favorite with two-tone leather panels and a low, easy-to-style shape."],
  ["nike-zoom-vomero-5", "Nike", "Zoom Vomero 5", 8895, "lifestyle", "runner", "Vomero 5", ["retro running", "running"], "Sail", "Beige", "#e9dfc8", "#9a9ca1", "vomero-5", "nike.com/ph",
    "A 2000s running design with breathable mesh, layered overlays and soft, springy cushioning."],
  ["adidas-samba-og", "adidas", "Samba OG", 6800, "lifestyle", "low", "Samba", [], "White / Black", "White", "#f4f4f1", "#1c1c1f", "samba-og", "adidas.com.ph",
    "The slim indoor-football classic: leather upper, suede toe overlay, three stripes and a gum sole."],
  ["adidas-gazelle-indoor", "adidas", "Gazelle Indoor", 7300, "lifestyle", "low", "Gazelle", [], "Blue", "Blue", "#2349a8", "#f4f4f1", "gazelle-indoor", "adidas.com.ph",
    "Soft suede, contrast stripes and a translucent gum sole give this terrace favorite its retro look."],
  ["adidas-campus-00s", "adidas", "Campus 00s", 5500, "lifestyle", "low", "Campus", [], "Brown", "Beige", "#8a4f2a", "#f4f4f1", "campus-00s", "sportscentral.ph",
    "A chunkier take on the suede Campus, with wide laces and a padded, skate-era feel."],
  ["adidas-handball-spezial", "adidas", "Handball Spezial", 6000, "lifestyle", "low", "Spezial", [], "Black / Gum", "Black", "#1c1c1f", "#f4f4f1", "handball-spezial", "adidas.com.ph",
    "A low suede court shoe with gold lettering and a grippy gum sole, born on the handball floor."],
  ["salomon-speedcross-6", "Salomon", "Speedcross 6", 10990, "performance", "runner", "Speedcross", ["running", "trail running"], "Assorted", "Blue", "#8fc7d1", "#1c1c1f", "speedcross", "ph.salomon.com",
    "A trail runner with deep, widely spaced lugs for grip on mud and loose ground, plus quick-pull lacing."],
  ["salomon-xa-pro-3d", "Salomon", "XA Pro 3D", 10990, "performance", "runner", "XA Pro 3D", ["running", "trail running", "hiking"], "Black", "Black", "#1c1c1f", "#6b6b73", "xa-pro-3d", "ph.salomon.com",
    "A stable, durable all-terrain shoe for hikes and rough trails, with one-pull lacing."],
  ["salomon-xt-6", "Salomon", "XT-6", 12990, "lifestyle", "runner", "XT-6", ["retro running"], "White", "White", "#f4f4f1", "#9a9ca1", "xt-6-white", "ph.salomon.com",
    "Born for long-distance trail running and now a street staple: layered mesh upper, supportive Agile Chassis, grippy Contagrip outsole and one-pull Quicklace."],
  ["new-balance-550", "New Balance", "550", 6495, "lifestyle", "low", "550", [], "White / Burgundy", "Red", "#7a2433", "#f4f4f1", "nb-550", "tipidnation.com",
    "A revived late-80s basketball low with leather panels, perforations and a bold side N."],
  ["new-balance-574", "New Balance", "574 Classic", 6245, "lifestyle", "runner", "574", ["retro running"], "Burgundy", "Red", "#7a2433", "#e7e7e4", "nb-574", "zalora.com.ph",
    "An everyday retro runner in suede and mesh, comfortable enough for a full day on your feet."],
  ["new-balance-530", "New Balance", "530", 6295, "lifestyle", "runner", "530", ["retro running"], "White / Silver", "White", "#f4f4f1", "#9a9ca1", null, "zalora.com.ph",
    "A lightweight 2000s-style runner with open mesh and silver overlays."],
  ["new-balance-9060", "New Balance", "9060", 8995, "lifestyle", "runner", "9060", ["retro running"], "Grey", "Grey", "#9a9ca1", "#e7e7e4", null, "zalora.com.ph",
    "A chunky, sculpted sneaker with a wavy cushioned sole that mixes several New Balance running designs."],
  ["puma-suede-classic", "Puma", "Suede Classic", 5000, "lifestyle", "low", "Suede", [], "Red / White", "Red", "#b3261e", "#f4f4f1", "suede", "sportscentral.ph",
    "Puma’s long-running suede low with the sweeping side stripe and a flat rubber cupsole."],
  ["puma-speedcat-og", "Puma", "Speedcat OG", 7100, "lifestyle", "low", "Speedcat", [], "Red / White", "Red", "#c8442c", "#f1e9da", "speedcat", "ph.puma.com",
    "A slim motorsport-inspired suede shoe with a rounded heel and a thin, close-to-the-ground sole."],
  ["puma-palermo", "Puma", "Palermo", 6000, "lifestyle", "low", "Palermo", [], "Green / Gum", "Green", "#275c43", "#e9dfc8", null, "zalora.com.ph",
    "A terrace-style low with a suede upper, T-toe panel and gum sole."],
];
