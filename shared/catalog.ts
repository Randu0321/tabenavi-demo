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
    dishes: ["Rice & curry", "Kottu roti", "Coconut sambol", "Watalappan"],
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
  location: string;
  address: string;
  nearestStation: string;
  hours: string;
  closedDay: string;
  phone: string;
  email: string;
  rating: number;
  dietary: string[];
  video: string;
  dietaryVerified: false;
  menu: MenuItem[];
};
const sriLankanGallery: Record<string, [string, string]> = {
  "sri-lankan-1": [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200",
    "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200",
  ],
  "sri-lankan-2": [
    "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200",
  ],
  "sri-lankan-3": [
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200",
  ],
  "sri-lankan-4": [
    "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200",
    "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=1200",
  ],
  "sri-lankan-5": [
    "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1200",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200",
  ],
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


const menuImagePaths: Record<string, string> = {
  "sri-lankan-1|0": "https://ordernow.lk/images/sri_lankan_rice_curry_chicken.webp",
  "sri-lankan-1|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMDfshHlfPzb-tqakrt5JPz0Djk2KR8G16WmRYQRCxCQ&s=10",
  "sri-lankan-1|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSJuES_Qk75BxcBEBg2XVlH7pV4wiZXEXQo9IuJKuSgw&s=10",
  "sri-lankan-1|3": "/menu/sri-lankan-1-menu-4.jpg",
  "sri-lankan-1|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8AifXqY_Ro5QEG0W4VBk4GJjBGzbhf_-3oFGpA7CXVw&s=10",
  "sri-lankan-1|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA3mOgBaSafrQjzsSEdjZ7ZWXPeZ9egP2cwEE8oey35w&s=10",

  "sri-lankan-2|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOg3vHQGHwQKY1cu-LuCiHpe4zt6XAWLqBsATO3YCpAgn7NTDfGkR2mu0&s=10",
  "sri-lankan-2|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMDfshHlfPzb-tqakrt5JPz0Djk2KR8G16WmRYQRCxCQ&s=10",
  "sri-lankan-2|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7GpcD5XbInvkTgCCdsyXwB1JJyYP9xDEyesPzNIPcYA&s=10",
  "sri-lankan-2|3": "/menu/sri-lankan-2-menu-4.jpg",
  "sri-lankan-2|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDPhBP5IZjsGftdbmc5UERr_bObYnlf30IhEAer0aEKw&s=10",
  "sri-lankan-2|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3MV2aOss5YDY7eisqLJjRja2_6JCimwCOhWqt926YGA&s=10",

  "sri-lankan-3|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7PyXMVWHsHOb_mvW6FncBWi2pcZDalnOCDagptl-T5Q&s=10",
  "sri-lankan-3|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgbdB9nivo3Pyo-d6zN8e2WQD3Ro0gvWUzGkXvfjwMgQ&s=10",
  "sri-lankan-3|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsZYaeE2_qBUkLCmqopCaIq8mTZhLcroakAzO2b8IktQ&s=10",
  "sri-lankan-3|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRN0gLUCCV5h6VNWrbps4gKhttKv1c3_fAusmgx25_bpg&s=10",
  "sri-lankan-3|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR49Od1FuepUwWHgIhoWSkQdOWA330oJQvD3x7bgsCAZw&s=10",
  "sri-lankan-3|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_sg5j7zkR_VcNwxqQQ77Funq8InAmc4hnZwuHDfONtg&s=10",

  "sri-lankan-4|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIKxpJi4GFo1RSVS2DbsxkAgeFrVKvFlOZ5YF9eGLX-Q&s=10",
  "sri-lankan-4|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTfaO0RW7OvFplpo_cH3jio5-84MCoeTSScuyVW4GyGw&s=10",
  "sri-lankan-4|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsAlLA1auFdmdlsD8qU3sh4dkLb61-URmblThe7pRqVw&s=10",
  "sri-lankan-4|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQADrRnYuP8NqrDxgv6LJb2OWvshaxYQlHHmxdY-hFmww&s=10",
  "sri-lankan-4|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYMmgYaQ0C-eTKYhRvrRE7FkIvuda-3uryFzoBEeBv7g&s=10",
  "sri-lankan-4|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_fwRsnqY5399BE70t5jtq2bLzRNkOnWb1qiw3xkOsng&s=10",

  "sri-lankan-5|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeuK8aDv2LE9Uh8cSOWsp8kq8GsvB5kikX3f5PwLjAnA&s=10",
  "sri-lankan-5|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvbc4D8JdQBC_Q--9Ez3mt_mUy1FA-PhUOje-2qCNFgQ&s=10",
  "sri-lankan-5|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdwYDzBeid4cVNeDkhws-g8mTHnVnbxgASTzOotWsixw&s=10",
  "sri-lankan-5|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpsEIYqq4MBSGLVzbbTo_Woy9NkOxWTw1Vsz-LGvvqpA&s=10",
  "sri-lankan-5|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyTWNBmN6iSTY9jabypjlT9QcIh9p4THwQJncR-6Pzag&s",
  "sri-lankan-5|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_fwRsnqY5399BE70t5jtq2bLzRNkOnWb1qiw3xkOsng&s=10",

  "nepalese-1|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrcvqvvsGbJKdRJrb8FBxB9PV8GcDiCaNZ7RYHG5ZIRA&s=10",
  "nepalese-1|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5sf3775bT-tmqL4_gA0MvHbaOkCG6L0dDZL__oXadJg&s=10",
  "nepalese-1|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVZHtaN4Z1zjWWyuVllmHrWfEE9l94GKg8I1ybptk9yw&s=10",
  "nepalese-1|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-C_TyKNaT-IQas6iVEQ_b9CeCnj41Ht2M8_h-BCPpsA&s=10",
  "nepalese-1|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzpfCkTaQXZnpGSb20EBGUb4JbC43OMCUFWP-cyMMq9A&s=10",
  "nepalese-1|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROzkph1rWf63TfTu0m3WaGPWRCHXgCV8OV-EIBkd2kKQ&s=10",

  "nepalese-2|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_vyx4_6KzbZkmC7sYTH-S5tRJ8zsLwmOT3yQB-dbmyQ&s=10",
  "nepalese-2|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMh985fjs_ySICegN7RAieAqKf-cyqwzlO33uT-CUIeg&s=10",
  "nepalese-2|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKkWrh_DJV1RSwD2UT80QYBjPR6ByQeQN2go_AIM5CPw&s=10",
  "nepalese-2|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgpIecrEF7t5xSFmrAunG3pYrh9ZOUxMi6kqNhf3sfqA&s=10",
  "nepalese-2|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0g6FKEBA-_JHL47lI51cg-jFIVTtYnN2Il6e5OWKXeA&s=10",
  "nepalese-2|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuqKioAhnWU57vOCK-6d7NAxMbUy5GMqdm9-Swhv4-hg&s=10",

  "nepalese-3|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDRsyLZa3xFML7c61wnpbXI-ps0v6KXOa5rrQgMG9-xw&s=10",
  "nepalese-3|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThZD89ghfpCKe4Y3CuCNiNSvRxyvtmtUmwAVl77FE6rw&s=10",
  "nepalese-3|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSETE28nxE00sgP6nhuCXRcivtgW56XCbmUmjmbbhzoTw&s=10",
  "nepalese-3|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSs2XBKQxiC1jPD5xi5JgiDcXLJDS6bZSHcudgzd2DvNQ&s=10",
  "nepalese-3|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaOoieXMfrjxT2yCsUzMTnP5nDr6U4fPvYhRBaLkyDLA&s=10",
  "nepalese-3|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVl1ajkg7mOhu5HNkytzik4_f1ScqLwrd-VkXFaX-DNQ&s=10",

  "nepalese-4|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjjEH6QKzH3BoJvtsKjCDlj-dnbH-c2LtjsQ_tRCc2DA&s=10",
  "nepalese-4|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUlxYXSU7hpKuNPjmX4l62cjr8FAMCImTw6pZumeQg4Q&s=10",
  "nepalese-4|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0t3nwK5haEHyOVCqETtdP7oyw3AYV7ghMvvGyDP95Lg&s=10",
  "nepalese-4|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBmxluAhpA8oQDJSh85iZ_mqN4yyPwMdnc-fEQewrK_Q&s=10",
  "nepalese-4|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdk2u4lUJAOeciROF1WUJFl18VkKqJ_QvervgEa9b-Bg&s=10",
  "nepalese-4|5": "https://nepalhillstea.ca/cdn/shop/files/special_black_tea_1880x.webp?v=1779226173",

  "nepalese-5|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWo-0ocFj_bTeGhE9yvdLX3KxbjzMbGY76qxCSuzsafQ&s=10",
  "nepalese-5|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgiMmpuyeJacY7-jA1N_fWU_oEee34yrZOCXZJDjogAA&s=10",
  "nepalese-5|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTV-wfqCvMmzcCsdUuDrjhZcMuisjwqXdS7dsBvTnO-Xw&s=10",
  "nepalese-5|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6cGxZj7lN7X8J4eb9QqLBeTecdQBp2TDwCni_otgCWg&s=10",
  "nepalese-5|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3LXUIwcJ2w1p7bDtr1pcUGizmk0H9dMAwNJ_xz5bziA&s=10",
  "nepalese-5|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqGmO5g4YsXNzTyGubArrHDFsVVaHzF-WSm8YWqsCxlA&s=10",

  "filipino-1|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvok3S08hAKpVpDFsfdWP2qUwVfXeeoo4H7bTZ3mzgDw&s=10",
  "filipino-1|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSibmp8j7MxracKeHs-lje7a_VhIh-OOhLZyfXszWgizw&s=10",
  "filipino-1|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTSJNvIsZ-oip30vNka2DSiDrUML_mMaAXnm2jKkL9jw&s=10",
  "filipino-1|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD84DazBSKLYwYwmVvxwb-sPhXemm-G4TXStoE5m60oA&s=10",
  "filipino-1|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDrbL0WGK1ZVANYS3qz8TesBLneXLppiEfResywbAV2A&s=10",
  "filipino-1|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpvil4xIzg_biKwf9Eyo4evoH66LFhGW0Xq3tqDC1o0A&s=10",

  "filipino-2|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQj5T4c-la3KcwmLPF3KX3j1dpCL1ObBUwzlrenas4xoA&s=10",
  "filipino-2|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUpsAmDVg-sYTAtNqk4wAUJDz_L55OXPtdzbKXDguOlw&s=10",
  "filipino-2|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQleROjztThxKQTQi2lPsgfwOctwIafAgXs4hbD6waYNA&s=10",
  "filipino-2|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWW2GtOoQ_xFOJWKV4magtLu5OypULI93JnTpDRJz9bQ&s=10",
  "filipino-2|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKbcnX6CijDN7HXQ0IT3f4UlP1juu8H3MzswLo8tvPbA&s=10",
  "filipino-2|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVICJJD4qtVEI9-TZ_kJsJZq_9JRCbQ6-SwXuZYUg0sA&s=10",

  "filipino-3|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlakC9pbsyYt1mxE3cogtr6TxGsdHse5KZ8QTPFBqv6Q&s=10",
  "filipino-3|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQt-3-IcQsEa8oQcHcics0vVRG4JKgLNjqrvwooTvr9vg&s=10",
  "filipino-3|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQD_sPAaLwK3g8Nt6Zq4_wZiMp9BJ8hfgqJ19TTBYtRSQ&s=10",
  "filipino-3|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTluCoTmu9oI57l8J36Su0hQTC596EvF3rPKWkpWtXjkQ&s=10",
  "filipino-3|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJHp5R9XJMEAaiyBKd4li1CZNV3cproS_BCEBDUe8h7A&s=10",
  "filipino-3|5": "/https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGTtt1VKHuCQZcbEnU_en60sWnJKz10v30odtGmAFGhQ&s=10",

  "filipino-4|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLQycejTfFro1qL53OGwBg-aDE9gmaSIypuG09FqrGuA&s=10",
  "filipino-4|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRM7jzORRE93vgt-F3XvNUSRFvsZ05X4qdxSyfdOchEDw&s=10",
  "filipino-4|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-Ij_9356j13TJbcENuw9u7uLIhqAGP72PghAPzBvlRw&s=10",
  "filipino-4|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScV2wXkdMVYuAXoeWm-n2MRdnK2E03hLF_62ITtCAlCg&s=10",
  "filipino-4|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1EoVab96TUsQNy4n_fW_DGfu0ArMAZzFLxDW0be1s0g&s=10",
  "filipino-4|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdbXiUktm_uZDpqztOJ5jP8-aQ9EURyixOUe4bQ3nfRA&s=10",

  "filipino-5|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4ZDu2yjNDKfv7oT4qtLN30uPbf-zj50t51BHJsuNaIw&s=10",
  "filipino-5|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUO4LpIVlOXQB0Qed35FWva9QHcrHjhDBUt1zVHPUE2Q&s=10",
  "filipino-5|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSN8pboId-QPH1S-1wUoFXFQ6PwaWHm_fk-hqPpTnohIw&s=10",
  "filipino-5|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0sfp6fLwa-KnTpqQKTbEEobACblGkmN7QHuxaa70aSA&s=10",
  "filipino-5|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQP3crZxfpQx8RR0nAsNOeCaRPUv8T2biB_1Sxwq4nzoQ&s=10",
  "filipino-5|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKw-xOCF6vZA2YDjMBZfNhQ6alOge0gFcd6Jn3V17deg&s=10",

  "chinese-1|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIggIx4u_FNAD7s7C0aHsy7eJzesTK2xjGinK4QwSl3g&s=10",
  "chinese-1|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYGdRkO6iUorfPKexv5O1K7GbBpVPrvLav2rC47eyMdA&s=10",
  "chinese-1|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZezlhldQuJ8PxRCQrWrqafyid4Keq9jj5KmOCMc56JA&s=10",
  "chinese-1|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTM6pm5z5YkPtz5hHZ5HB4zUMrq7LFAwyJnr5mDF5UUhA&s=10",
  "chinese-1|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTY4URdO9VfF861B-pNOG208cE-f3o3RR2K-pmQljo3LA&s=10",
  "chinese-1|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOhRnQ8cVDAw49lV3WH1RpfLNCIMV6bXNsaYq0xc3VTw&s=10",

  "chinese-2|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTV9ZeAhJzZzE4I11T841Ke2bTfmca3FNbvGCBnZ3lnDg&s=10",
  "chinese-2|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSy3AIzmbOZB7X0TAAHnc0MO4ci6hdN4ck8neRcv_Tu9g&s=10",
  "chinese-2|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFVGQlQlWpLWKlR0XC54Ume0aa2gRaeJH4uauqwgxKKQ&s=10",
  "chinese-2|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzDRiuDQx3t-Apznu0bw6E86xeBGzZwMiYSS9ybT46ag&s=10",
  "chinese-2|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwVSQ-FTyQkotScFUONd5IOYqV_0OGfXBVlg9Irr71ig&s=10",
  "chinese-2|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3QQKb-Yya5zq4qszQrjXDhetp3kEPzdBR9RaVfyyfaA&s=10",

  "chinese-3|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTV9ZeAhJzZzE4I11T841Ke2bTfmca3FNbvGCBnZ3lnDg&s=10",
  "chinese-3|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6K2mJDuCts2jR3lrVPegffOMEaTbaDj1zFmeAe4b_uA&s=10",
  "chinese-3|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsPX-Gy7DEbdu2nPJCWZR8EJ-Sz4X7ivMx3C-MWfCqQA&s=10",
  "chinese-3|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRenQ-k4LF4yP7UFLTPWzgufG8JlA4QlmJM2WvlVDxHSA&s=10",
  "chinese-3|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7L1RcDYOKSoSOe-WAmAiPw45RvxrakSiA0fGFaC3-nQ&s=10",
  "chinese-3|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpo95kRUf345MHotCMKesAtTCeYDeaRbLtEJjlp0u23Q&s=10",

  "chinese-4|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX3R8tUl3F_O3XAPYSIjL1RVSCSbU5YG1amkeTlAe_CQ&s=10",
  "chinese-4|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpd94zXqRQQUVRO2pfrLEZIdbjUdiIhJleaYJsZ-OgDw&s=10",
  "chinese-4|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_7mZOs1eV7uTgkOgy9XAPVWEVM2H8vfjgXYD_fmJC9A&s=10",
  "chinese-4|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqxECyGf-CRO4COl7Q95cLgs9KkGYOVB6RgNY--C3DCA&s=10",
  "chinese-4|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvrwZalNFQoeQ1J68gtw_AZNzYOeif2WL0MAa-_dQCOQ&s=10",
  "chinese-4|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6ktSXuHwoV0VHgUVLT_yKxcCnyitm3YijaIdIfeJqzg&s=10",

  "chinese-5|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh6yxz3GlqiDzqtOgy_dRGnAcCv1-q5ra1DhwO5biOYA&s=10",
  "chinese-5|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_0ls28sU3Z5UEz6nJnleEi9QYJQX0umJ9UG9CvQwIzQ&s=10",
  "chinese-5|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnnq1aQ5bh3__IHQRbVqEdl9n7CrSBdQOqkAHr8j5WhQ&s=10",
  "chinese-5|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9NGMwDIB3xH26M-70GVz7Akdw4Fa-cfX3EtRJvLbn4g&s=10",
  "chinese-5|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTROH8r_s7Vz4Slm98hdEam1Dj3slgOtaWMvwnKLlOMA&s=10",
  "chinese-5|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS1wt7MNQA8YJxDR2jdWTG4ekwOba3RGThMcFtsrb_9w&s=10",

  "other-1|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPQET5G8lLMLdYTri3dauYZtfZO_n85269DJe-zpqnAQ&s=10",
  "other-1|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6jKgbslnr8uDKZ8eGaz2qwiu_LGMJ1I-reGTdxBkofw&s=10",
  "other-1|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaJh4M_HWA8ubsqAVqPnrp9eUKCrRuEW1e-xWJZHXflw&s=10",
  "other-1|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTW5fGkhAomDa9PrbD_E6cMdgr26AZJLPZNGVLCCFGODw&s=10",
  "other-1|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp7MFSbPeOdfoM4LPEyfJUZS10UWcQ0Y9OY05hQSN0-A&s=10",
  "other-1|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_QhnAn4SiWqGzu2xneXGG4XVshvGKp2EspC_J3EL9LQ&s=10",

  "other-2|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHrQG2txa88rx-9fX6VHbZnK_VlXEQCzFSINymKkDjeQ&s=10",
  "other-2|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxYLNWkdmiVaNF7z49TidYbLRyiPOmId2pWsZwPlfrWA&s=10",
  "other-2|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRu5Ai2f6wClHP04cqyZcLN6UFXNqHsymtkQQzJcz-2Nw&s=10",
  "other-2|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBzaDz0_u8tNzbExgh66n3GAO06TZ8K7lJb3p3_w12vw&s",
  "other-2|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQU4U-AS6221FXJ49qUR-Fgx2aDHRq160BNhwqB_TAqw&s=10",
  "other-2|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_DiNb8cfc-qdp42Lno4PxybHTiHh_RydBdbfdVZMNBw&s=10",

  "other-3|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmc7Nxc0GICrt6tmlHQSXuVRGtUw1dzUIfZATC6C2d1Q&s=10",
  "other-3|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQEIRnvMfJgT0wLmjbt8W5j0VCYKKwriJcNf9tUjsvrQ&s=10",
  "other-3|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYvCLwYlGFcfuHGe071ukllTC2GDkSjlWFCUH_bWXolg&s=10",
  "other-3|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVCdK0HsdYOGh25lXxCrzv93SvvTsdpM1A4GWRS5OFRw&s=10",
  "other-3|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlg5LJhUf2IjhvsYaOuVcsEeiyAW6QtwNJsEecxSyj2w&s=10",
  "other-3|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDiEsrq0EiChPhthaXnWRDq41KWGIRNy74tPiHnV9NVw&s=10",

  "other-4|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHS8yixmw3A1rA-nwWcVSX1owoZZtMxpxy9QgGhU7X4Q&s=10",
  "other-4|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNTxu3fu86WY5W3lqXcbJchj4huv7fURoV4cmblZ-wQA&s=10",
  "other-4|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrP-w39IfaZAyktIXrR-5G0mbgbGeufqRN4nq2lkuhQA&s=10",
  "other-4|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiT_HdAyYgKwsSr0RgGcz2wKfQj4SRopXvH1LQNtfDTg&s",
  "other-4|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7TwAAKSynxZaulT07afgnQDGVZcfK35Y7xmp0xfTkIQ&s=10",
  "other-4|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShScCtEh36m99i7Xs79jvIJOXnf4pRUmiDZnX2Iopfow&s=10",

  "other-5|0": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwjRcxNTEBIjknV8g_yx9_X7PMU_h7qNKTcvYDDAgEoQ&s=10",
  "other-5|1": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMkaHIv3vkMmyvi13E0U5EK_LvV2K0CPXHyUxSv2O5_w&s=10",
  "other-5|2": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSY3ibaEhnjRB19xNuPkZawwzJGmbGhGVHB9HyEpfUJzA&s=10",
  "other-5|3": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS39VK5lmHGnr-Jrbnf1gbLtkYvQkMuuBgWm5EDcQWJCg&s=10",
  "other-5|4": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy3krJKg0_3sYxfRl-9Ej8KkcyCN-LMsDUvJlxJ3C1XA&s=10",
  "other-5|5": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7t4BFiww7ktQLuCwhaShG0ZE5BVbxhU_3W3vs0hMgDg&s=10",
};

function menuPhoto(name: string, position: number, restaurantId?: string, dishIndex?: number): string {
  if (restaurantId !== undefined && dishIndex !== undefined) {
    const custom = menuImagePaths[`${restaurantId}|${dishIndex}`];
    if (custom) return custom;
  }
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



const demoAreas = [["Shinjuku", "Tokyo"], ["Shibuya", "Tokyo"], ["Ikebukuro", "Tokyo"], ["Asakusa", "Tokyo"], ["Ginza", "Tokyo"], ["Yokohama", "Kanagawa"], ["Ueno", "Tokyo"], ["Akihabara", "Tokyo"], ["Roppongi", "Tokyo"], ["Kichijoji", "Tokyo"], ["Osaka Namba", "Osaka"], ["Kyoto Gion", "Kyoto"], ["Nagoya Sakae", "Aichi"], ["Fukuoka Tenjin", "Fukuoka"], ["Sapporo Odori", "Hokkaido"], ["Kobe Sannomiya", "Hyogo"], ["Sendai Ichibancho", "Miyagi"], ["Hiroshima Hondori", "Hiroshima"], ["Kawasaki", "Kanagawa"], ["Chiba Chuo", "Chiba"], ["Shimokitazawa", "Tokyo"], ["Nakano", "Tokyo"], ["Koenji", "Tokyo"], ["Ebisu", "Tokyo"], ["Kagurazaka", "Tokyo"]];
const demoHours = ["11:00\u201322:00", "11:30\u201322:30", "10:30\u201321:30", "11:00\u201323:00", "12:00\u201322:00"];
const demoClosedDays = ["Monday", "Tuesday", "Wednesday", "Open every day", "Thursday"];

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
      video: `/video/restaurants/${c.id}-${index + 1}.mp4`,
      name,
      categoryId: c.id,
      categoryKey: c.key,
      cuisine,
      country: c.id === "other" ? ["Japan", "South Korea", "Thailand", "Italy", "Vietnam"][index] : c.country,
      flag: c.id === "other" ? ["🇯🇵", "🇰🇷", "🇹🇭", "🇮🇹", "🇻🇳"][index] : ({LK:"🇱🇰", NP:"🇳🇵", PH:"🇵🇭", CN:"🇨🇳"} as Record<string,string>)[c.flag] || "🌏",
      overview: `${name} is a sample ${cuisine} dining destination, featuring a welcoming ${["cozy", "casual", "lively", "intimate", "family-friendly"][index]} atmosphere. Explore signature dishes, seasonal favorites, and a menu inspired by ${c.id === "other" ? ["Japan", "South Korea", "Thailand", "Italy", "Vietnam"][index] : c.country}. Descriptions, prices and restaurant information are illustrative, not verified business listings.`,
      // Use a unique two-photo gallery for each Sri Lankan restaurant.
      // Other restaurants keep their existing photos.
      image:
        sriLankanGallery[`${c.id}-${index + 1}`]?.[0] ??
        `https://images.unsplash.com/${restaurantPhotos[(categories.indexOf(c) * 5 + index) % restaurantPhotos.length]}?auto=format&fit=crop&w=1100&q=80&sat=${90 + index * 2}`,
      images:
        sriLankanGallery[`${c.id}-${index + 1}`] ?? [
          `https://images.unsplash.com/${restaurantPhotos[(categories.indexOf(c) * 5 + index) % restaurantPhotos.length]}?auto=format&fit=crop&w=1100&q=80&sat=${90 + index * 2}`,
          c.image,
        ],
      priceMin: base,
      priceMax: base + 1000,
      atmosphere: ["cozy", "casual", "lively", "intimate", "family"][index],
      dishes: c.id === "other" ? [c.dishes[index]] : [...c.dishes],
      isDemo: true as const,
      ...(() => {
        const n = categories.indexOf(c) * 5 + index;
        const [area, city] = demoAreas[n % demoAreas.length];
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        return {
          location: `${area}, ${city}`,
          address: `${(n % 4) + 1}-${(n % 9) + 1}-${(n % 15) + 1} ${area}, ${city}`,
          nearestStation: `${area} Station (${3 + (n % 6)} min walk)`,
          hours: demoHours[n % demoHours.length],
          closedDay: demoClosedDays[n % demoClosedDays.length],
          phone: `03-${1000 + n * 37}-${2000 + n * 53}`,
          email: `hello@${slug}.example.com`,
          rating: Math.round((4.1 + (n % 8) * 0.1) * 10) / 10,
          dietary: [
            ["vegetarian", "vegan", "glutenFree"],
            ["vegetarian", "halal", "spiceLevel"],
            ["vegetarian", "glutenFree", "allergenInfo"],
            ["vegan", "halal", "spiceLevel"],
            ["vegetarian", "vegan", "halal", "allergenInfo"],
          ][index % 5],
        };
      })(),
      dietaryVerified: false as const,
      menu: dishNames.map((dish, i) => ({
        id: `${c.id}-${index + 1}-menu-${i + 1}`,
        name: dish,
        section: sections[i],
        price: i === 5 ? 350 : [650, base, base - 150, 550, 800][i],
        image: menuPhoto(dish, i + index, `${c.id}-${index + 1}`, i),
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
