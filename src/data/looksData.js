import greenSaree from "../Assets/Images/Looks/green-saree.png";
import ivoryElephant from "../Assets/Images/Looks/ivory-elephant.png";
import marigoldFestive from "../Assets/Images/Looks/marigold-festive.png";
import purpleBanarasi from "../Assets/Images/Looks/purple-banarasi.png";
import raniPinkPeacock from "../Assets/Images/Looks/rani-pink-peacock.png";
import redSaree from "../Assets/Images/Looks/red-saree.png";
import royalCobalt from "../Assets/Images/Looks/royal-cobalt.png";
import turquoiseKanjivaram from "../Assets/Images/Looks/turquoise-kanjivaram.png";

// Rail saree & blouse product images for inspect thumbnails
import railEmeraldSaree from "../Assets/Images/Rail/emerald-green-ivory-embroidered-half-saree-langa.png";
import railPurpleCreamSaree from "../Assets/Images/Rail/purple-and-cream-half-saree-langa.png";
import railYellowOrangeSaree from "../Assets/Images/Rail/yellow-orange-saree.png";
import railDarkPurpleSaree from "../Assets/Images/Rail/dark-purple-saree.png";
import railMagentaSaree from "../Assets/Images/Rail/magenta-saree.png";
import railRedIvorySaree from "../Assets/Images/Rail/red-ivory-half-saree-langa.png";
import railRoyalBlueSaree from "../Assets/Images/Rail/royal-blue-gold-bridal-half-saree-langa.png";
import railTealGoldSaree from "../Assets/Images/Rail/teal-gold-half-saree-langa.png";

import railGreenBlouse from "../Assets/Images/Rail/green-full-sleeve-blouse.png";
import railBrightPinkBlouse from "../Assets/Images/Rail/bright-pink-full-sleeve-blouse.png";
import railBrightRedBlouse from "../Assets/Images/Rail/bright-red-full-sleeve-blouse.png";
import railPurpleBlouse from "../Assets/Images/Rail/purple-full-sleeve-blouse.png";
import railBlueBlouse from "../Assets/Images/Rail/blue-half-sleeve-blouse.png";
import railLightPinkBlouse from "../Assets/Images/Rail/light-pink-half-sleeve-blouse.png";

export const LOOKS_DATA = [
  {
    id: "greenSaree",
    lookNumber: "01",
    title: "Emerald Kanjivaram",
    subtitle: "Temple border silk with antique gold accents",
    image: greenSaree,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Emerald Zari Kanjivaram Saree",
        detail: "Pure mulberry silk • Gold temple border",
        price: 32500,
        x: 56,
        y: 62,
        swatch: "#1b5e3a",
        image: railEmeraldSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Emerald Silk Full-Sleeve Blouse",
        detail: "Handloom raw silk • Gold zari border",
        price: 5400,
        x: 42,
        y: 31,
        swatch: "#1b5e3a",
        image: railGreenBlouse,
      }
    ],
  },
  {
    id: "ivoryElephant",
    lookNumber: "02",
    title: "Ivory Elephant",
    subtitle: "Classic ivory tissue silk with rani pink contrast",
    image: ivoryElephant,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Ivory Elephant Motif Kanjivaram",
        detail: "Pure zari tissue • Heritage pallu",
        price: 36000,
        x: 56,
        y: 61,
        swatch: "#e8dfd1",
        image: railPurpleCreamSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Rani Pink Raw Silk Blouse",
        detail: "Tailored boat neck • Zari trim",
        price: 4800,
        x: 42,
        y: 31,
        swatch: "#b81d5b",
        image: railBrightPinkBlouse,
      }
    ],
  },
  {
    id: "marigoldFestive",
    lookNumber: "03",
    title: "Marigold Festive",
    subtitle: "Sunlit marigold silk paired with emerald accents",
    image: marigoldFestive,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Marigold Zari Woven Saree",
        detail: "Pure Korvai silk • Crimson border",
        price: 29800,
        x: 56,
        y: 62,
        swatch: "#e5941a",
        image: railYellowOrangeSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Crimson Embroidered Blouse",
        detail: "Zardosi sleeve border • Silk lining",
        price: 5200,
        x: 42,
        y: 31,
        swatch: "#9e1c2b",
        image: railBrightRedBlouse,
      }
    ],
  },
  {
    id: "purpleBanarasi",
    lookNumber: "04",
    title: "Purple Banarasi",
    subtitle: "Royal plum kadhua weave with silver-gold zari",
    image: purpleBanarasi,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Plum Katan Banarasi Saree",
        detail: "Handwoven kadhua • Floral jaal",
        price: 38500,
        x: 56,
        y: 62,
        swatch: "#5a2461",
        image: railDarkPurpleSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Deep Plum Zari Blouse",
        detail: "Katan silk • Sweetheart neckline",
        price: 5600,
        x: 42,
        y: 31,
        swatch: "#4a1c52",
        image: railPurpleBlouse,
      }
    ],
  },
  {
    id: "raniPinkPeacock",
    lookNumber: "05",
    title: "Rani Pink Peacock",
    subtitle: "Vibrant magenta silk with cobalt contrast & peacock pallu",
    image: raniPinkPeacock,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Rani Pink Peacock Kanjivaram",
        detail: "Pure zari • Mayilchakram motif",
        price: 34900,
        x: 57,
        y: 63,
        swatch: "#d81b60",
        image: railMagentaSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Midnight Navy Zari Blouse",
        detail: "Contrast raw silk • Zari border",
        price: 4900,
        x: 42,
        y: 30,
        swatch: "#1b2b5e",
        image: railBlueBlouse,
      }
    ],
  },
  {
    id: "redSaree",
    lookNumber: "06",
    title: "Crimson Bridal",
    subtitle: "Heirloom bridal vermilion silk with intricate gold zari",
    image: redSaree,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Bridal Vermilion Kanjivaram",
        detail: "Heavy pure gold zari • Bridal weave",
        price: 44500,
        x: 56,
        y: 62,
        swatch: "#a81322",
        image: railRedIvorySaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Maggam Handwork Blouse",
        detail: "Zardosi & beadwork • Bridal silk",
        price: 8900,
        x: 42,
        y: 31,
        swatch: "#8c0f1c",
        image: railBrightRedBlouse,
      }
    ],
  },
  {
    id: "royalCobalt",
    lookNumber: "07",
    title: "Royal Cobalt",
    subtitle: "Electric cobalt blue silk with antique silver-gold border",
    image: royalCobalt,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Cobalt Blue Zari Saree",
        detail: "Pure Kanjivaram silk • Contrast border",
        price: 31200,
        x: 56,
        y: 62,
        swatch: "#1737a6",
        image: railRoyalBlueSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Magenta Silk Contrast Blouse",
        detail: "Tailored cap sleeve • Gold piping",
        price: 4600,
        x: 42,
        y: 31,
        swatch: "#b51b58",
        image: railBrightPinkBlouse,
      }
    ],
  },
  {
    id: "turquoiseKanjivaram",
    lookNumber: "08",
    title: "Turquoise Kanjivaram",
    subtitle: "Oceanic turquoise weave paired with coral-pink silk",
    image: turquoiseKanjivaram,
    pieces: [
      {
        id: "saree",
        number: 1,
        category: "Saree",
        name: "Turquoise Korvai Kanjivaram",
        detail: "Pure silk • Geometric zari border",
        price: 33400,
        x: 56,
        y: 62,
        swatch: "#137a87",
        image: railTealGoldSaree,
      },
      {
        id: "blouse",
        number: 2,
        category: "Blouse",
        name: "Coral Pink Silk Blouse",
        detail: "Soft raw silk • Zari cuffs",
        price: 4700,
        x: 42,
        y: 31,
        swatch: "#d43b6a",
        image: railLightPinkBlouse,
      }
    ],
  },
];

export const formatINR = (amount) => `₹${amount.toLocaleString("en-IN")}`;
