export const heroImage =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85";
export const categories = [
  {
    id: "sri-lankan",
    key: "sriLankan",
    label: "Sri Lankan",
    country: "Sri Lanka",
    flag: "LK",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80",
    dishes: ["Rice & curry", "Kottu roti", "Nasi-Goreng", "Watalappan"],
    names: [
      "Ceylon Spice House",
      "Colombo Kitchen",
      "Lankan Taste",
      "Serendib Restaurant",
      "Kandy Curry House",
    ],
  },
  {
    id: "nepalese",
    key: "nepalese",
    label: "Nepalese",
    country: "Nepal",
    flag: "NP",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80",
    dishes: ["Steamed momo", "Dal bhat", "Chow mein", "Sel roti"],
    names: [
      "Himalaya Momo Kitchen",
      "Kathmandu Dining",
      "Everest Spice",
      "Nepalese Kitchen",
      "Himalayan Curry House",
    ],
  },
  {
    id: "filipino",
    key: "filipino",
    label: "Filipino",
    country: "Philippines",
    flag: "PH",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
    dishes: ["Chicken adobo", "Lumpia", "Pancit", "Halo-halo"],
    names: [
      "Manila Flavors",
      "Pinoy Kitchen",
      "Manila Grill",
      "Filipino Taste House",
      "Island Spoon",
    ],
  },
  {
    id: "chinese",
    key: "chinese",
    label: "Chinese",
    country: "China",
    flag: "CN",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80",
    dishes: [
      "Pan-fried dumplings",
      "Mapo tofu",
      "Dan dan noodles",
      "Sesame balls",
    ],
    names: [
      "Dragon Wok",
      "Golden Dumpling",
      "Sichuan House",
      "Jade Garden",
      "Red Lantern Kitchen",
    ],
  },
  {
    id: "other",
    key: "other",
    label: "International",
    country: "Around the world",
    flag: "INT",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
    dishes: ["Tonkotsu ramen", "Korean barbecue", "Pad Thai", "Pasta", "Pho"],
    names: [
      "Sakura Ramen",
      "Seoul Gogi",
      "Bangkok Thai Table",
      "Bella Tavola",
      "Pho Saigon",
    ],
  },
] as const;
export type CategoryId = (typeof categories)[number]["id"];
export type MenuItem = {
  id: string;
  name: string;
  section: string;
  price: number;
  image: string;
  descriptionKey: string;
  dietaryVerified: false;
  isDemo: true;
};
export type DemoRestaurant = {
  id: string;
  name: string;
  categoryId: CategoryId;
  categoryKey: string;
  cuisine: string;
  country: string;
  flag: string;
  overview: string;
  image: string;
  images: string[];
  priceMin: number;
  priceMax: number;
  atmosphere: string;
  dishes: string[];
  isDemo: true;
  location: null;
  rating: null;
  hours: null;
  dietaryVerified: false;
  menu: MenuItem[];
};
const restaurantPhotos = ["photo-1517248135467-4c7edcad34c4", "photo-1552566626-52f8b828add9", "photo-1414235077428-338989a2e8c0", "photo-1559339352-11d035aa65de", "photo-1514933651103-005eec06c04b", "photo-1550966871-3ed3cdb5ed0c", "photo-1555992336-03a23c7b20ee", "photo-1544148103-0773bf10d330", "photo-1592861956120-e524fc739696", "photo-1550966871-3ed3cdb5ed0c", "photo-1559339352-11d035aa65de", "photo-1555992336-03a23c7b20ee", "photo-1552566626-52f8b828add9", "photo-1517248135467-4c7edcad34c4", "photo-1544148103-0773bf10d330", "photo-1550966871-3ed3cdb5ed0c", "photo-1514933651103-005eec06c04b", "photo-1414235077428-338989a2e8c0", "photo-1592861956120-e524fc739696", "photo-1555992336-03a23c7b20ee", "photo-1552566626-52f8b828add9", "photo-1544148103-0773bf10d330", "photo-1517248135467-4c7edcad34c4", "photo-1559339352-11d035aa65de", "photo-1514933651103-005eec06c04b"] as const;

const dishPhotos: Record<string, string> = {
  // Sri Lankan
  "Rice & curry": "https://ordernow.lk/images/sri_lankan_rice_curry_chicken.webp",
  "Kottu roti": "PASTE_KOTTU_IMAGE_URL",
  "Coconut sambol": "PASTE_SAMBOL_IMAGE_URL",
  "Watalappan": "PASTE_WATALAPPAN_IMAGE_URL",

  // Nepalese
  "Steamed momo": "PASTE_MOMO_IMAGE_URL",
  "Dal bhat": "PASTE_DAL_BHAT_IMAGE_URL",
  "Chow mein": "PASTE_CHOW_MEIN_IMAGE_URL",
  "Sel roti": "PASTE_SEL_ROTI_IMAGE_URL",

  // Filipino
  "Chicken adobo": "PASTE_ADOBO_IMAGE_URL",
  "Lumpia": "PASTE_LUMPIA_IMAGE_URL",
  "Pancit": "PASTE_PANCIT_IMAGE_URL",
  "Halo-halo": "PASTE_HALO_HALO_IMAGE_URL",

  // Chinese
  "Pan-fried dumplings": "PASTE_DUMPLINGS_IMAGE_URL",
  "Mapo tofu": "PASTE_MAPO_TOFU_IMAGE_URL",
  "Dan dan noodles": "PASTE_DAN_DAN_IMAGE_URL",
  "Sesame balls": "PASTE_SESAME_BALLS_IMAGE_URL",

  // International
  "Tonkotsu ramen": "PASTE_RAMEN_IMAGE_URL",
  "Korean barbecue": "PASTE_KOREAN_BBQ_IMAGE_URL",
  "Pad Thai": "PASTE_PAD_THAI_IMAGE_URL",
  "Pasta": "PASTE_PASTA_IMAGE_URL",
  "Pho": "PASTE_PHO_IMAGE_URL",
};


function menuPhoto(name: string, position: number): string {
  const customPhotos: Record<string, string> = {
    "Rice & curry":
      "https://ordernow.lk/images/sri_lankan_rice_curry_chicken.webp",
  };

  const fallback = [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
    "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
    "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800",
  ];

  return customPhotos[name] ?? fallback[position % fallback.length];
}


export const restaurants: DemoRestaurant[] = categories.flatMap(c =>
  c.names.map((name, index) => {
    const cuisine =
      c.id === "other"
        ? ["Japanese", "Korean", "Thai", "Italian", "Vietnamese"][index]
        : c.label;
    const sections = [
      "starters",
      "mainDishes",
      "noodles",
      "desserts",
      "rice",
      "drinks",
    ];
    const dishNames =
      c.id === "other"
        ? [
            c.dishes[index],
            "Seasonal side",
            "House noodles",
            "Sweet finish",
            "Rice bowl",
            "House tea",
          ]
        : [...c.dishes, "Seasonal rice", "House tea"];
    const base = [1400, 1100, 1600, 1900, 1300][index];
    return {
      id: `${c.id}-${index + 1}`,
      name,
      categoryId: c.id,
      categoryKey: c.key,
      cuisine,
      country: c.id === "other" ? ["Japan", "South Korea", "Thailand", "Italy", "Vietnam"][index] : c.country,
      flag: c.id === "other" ? ["🇯🇵", "🇰🇷", "🇹🇭", "🇮🇹", "🇻🇳"][index] : ({LK:"🇱🇰", NP:"🇳🇵", PH:"🇵🇭", CN:"🇨🇳"} as Record<string,string>)[c.flag] || "🌏",
      overview: `${name} is a sample ${cuisine} dining destination, featuring a welcoming ${["cozy", "casual", "lively", "intimate", "family-friendly"][index]} atmosphere. Explore signature dishes, seasonal favorites, and a menu inspired by ${c.id === "other" ? ["Japan", "South Korea", "Thailand", "Italy", "Vietnam"][index] : c.country}. Descriptions, prices and restaurant information are illustrative, not verified business listings.`,
      image: `https://images.unsplash.com/${restaurantPhotos[(categories.indexOf(c) * 5 + index) % restaurantPhotos.length]}?auto=format&fit=crop&w=1100&q=80&sat=${90 + index * 2}`,
      images: [`https://images.unsplash.com/${restaurantPhotos[(categories.indexOf(c) * 5 + index) % restaurantPhotos.length]}?auto=format&fit=crop&w=1100&q=80&sat=${90 + index * 2}`, c.image],
      priceMin: base,
      priceMax: base + 1000,
      atmosphere: ["cozy", "casual", "lively", "intimate", "family"][index],
      dishes: c.id === "other" ? [c.dishes[index]] : [...c.dishes],
      isDemo: true as const,
      location: null,
      rating: null,
      hours: null,
      dietaryVerified: false as const,
      menu: dishNames.map((dish, i) => ({
        id: `${c.id}-${index + 1}-menu-${i + 1}`,
        name: dish,
        section: sections[i],
        price: i === 5 ? 350 : [650, base, base - 150, 550, 800][i],
        image: menuPhoto(dish, i + index),
        descriptionKey: "menuDescription",
        dietaryVerified: false as const,
        isDemo: true as const,
      })),
    };
  })
);
export const demoTimes = [
  "11:30",
  "12:30",
  "13:30",
  "17:30",
  "18:30",
  "19:30",
  "20:30",
];
export function findRestaurant(id: string) {
  return restaurants.find(r => r.id === id);
}
export function searchCatalog(query = "", category = "") {
  const q = query.toLocaleLowerCase().trim();
  return restaurants.filter(
    r =>
      (!category || r.categoryId === category) &&
      (!q ||
        [
          r.name,
          r.cuisine,
          r.categoryId,
          ...r.dishes,
          ...r.menu.map(m => m.name),
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(q))
  );
}
