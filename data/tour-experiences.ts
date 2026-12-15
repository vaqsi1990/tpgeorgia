import { routing, type AppLocale } from "@/i18n/routing";
import type { StoredTourRecord } from "@/lib/admin-types";
import { getValidCatalogImages } from "@/lib/catalog-images";

export const tourExperienceIds = [
  "horse-riding",
  "cooking-masterclasses",
  "wine-tasting",
  "tea-experiences",
  "traditional-crafts",
  "local-family-experiences",
  "jeep-adventures",
  "boat-yacht-trips",
] as const;

export type TourExperience = (typeof tourExperienceIds)[number];

export function isTourExperience(value: string): value is TourExperience {
  return (tourExperienceIds as readonly string[]).includes(value);
}

export const experienceFallbackImages: Record<TourExperience, string> = {
  "horse-riding": "/dest/adjara/khulo.jpg",
  "cooking-masterclasses": "/experiences/cooking-masterclasses.jpg",
  "wine-tasting": "/dest/guria/gvino.jpg",
  "tea-experiences": "/dest/guria/debi.jpg",
  "traditional-crafts": "/experiences/traditional-crafts.jpg",
  "local-family-experiences": "/dest/guria/menabde.jpg",
  "jeep-adventures": "/dest/adjara/goderdzi.webp",
  "boat-yacht-trips": "/experiences/boat-yacht-trips.jpg",
};

const experiencePrimaryTourIds: Partial<Record<TourExperience, string>> = {
  "horse-riding": "racha-signature-horseback",
  "jeep-adventures": "jeep-tour-merisi-mountains",
};

const tourExperiencesById: Record<string, readonly TourExperience[]> = {
  "adjara-forest-horseback": ["horse-riding"],
  "racha-signature-horseback": ["horse-riding"],
  "caucasus-odyssey-12day": [
    "cooking-masterclasses",
    "wine-tasting",
    "traditional-crafts",
    "local-family-experiences",
  ],
  "adjara-must-see-5n": [
    "wine-tasting",
    "local-family-experiences",
    "boat-yacht-trips",
  ],
  "batumi-georgia-discovery-6n": [
    "cooking-masterclasses",
    "local-family-experiences",
  ],
  "batumi-western-georgia-6n": [
    "cooking-masterclasses",
    "wine-tasting",
    "local-family-experiences",
  ],
  "jeep-tour-merisi-mountains": [
    "jeep-adventures",
    "local-family-experiences",
    "cooking-masterclasses",
    "wine-tasting",
  ],
  martvili: [
    "boat-yacht-trips",
    "local-family-experiences",
    "cooking-masterclasses",
  ],
  svaneti12day: ["wine-tasting"],
  vardzia: ["wine-tasting"],
  svaneti3day: [],
  imereti: ["cooking-masterclasses"],
  machakhela: ["traditional-crafts", "local-family-experiences"],
  greenLake: [],
  gomisMta: ["tea-experiences"],
  mountainAdjara: ["wine-tasting"],
  journeyCenturies: ["wine-tasting", "traditional-crafts"],
  eveningCity: ["boat-yacht-trips"],
  batumiBotanical: [],
  "tbilisi-walking": [],
};

const tourExperienceHighlights: Record<
  string,
  Partial<Record<TourExperience, Record<AppLocale, string>>>
> = {
  "adjara-forest-horseback": {
    "horse-riding": {
      ka: "ცხენით გასეირნება აჭარის ტყის ბილიკებზე (30 წთ / 1 სთ)",
      en: "Forest trail horseback ride in Makho (30 min / 1 hr)",
      ru: "Конная прогулка по лесным тропам Махо (30 мин / 1 ч)",
      zh: "马霍森林小径骑马体验（30 分钟 / 1 小时）",
    },
  },
  "racha-signature-horseback": {
    "horse-riding": {
      ka: "რაჭის მთისა და ალპური საცხენოსნო მარშრუტები",
      en: "5 alpine & village horseback trails in Racha",
      ru: "5 горных и сельских конных маршрутов в Раче",
      zh: "拉查 5 条高山与村庄骑马线路",
    },
  },
  "jeep-tour-merisi-mountains": {
    "jeep-adventures": {
      ka: "Wrangler 4×4 ჯიპ-ტური მერისისა და ღომას მთებში",
      en: "Wrangler 4×4 off-road trip to Merisi & Goma Mountain",
      ru: "Джип-тур на Wrangler 4×4 в горы Мериси и Гома",
      zh: "牧马人 4×4 越野车穿越梅里西与戈马山",
    },
    "cooking-masterclasses": {
      ka: "ტრადიციული აჭარული ყველის მომზადების მასტერკლასი",
      en: "Traditional Adjarian cheese-making masterclass",
      ru: "Мастер-класс по сыроварению в горной Аджарии",
      zh: "传统阿贾拉手工奶酪制作大师课",
    },
    "local-family-experiences": {
      ka: "სტუმრობა მთიანი აჭარის ოჯახში და ჯარას თაფლი",
      en: "Highland Adjara family visit & Jara honey tasting",
      ru: "В гостях у горной семьи и древнее пчеловодство «Джара»",
      zh: "探访阿贾拉高山家庭并体验古法 Jara 蜂蜜",
    },
    "wine-tasting": {
      ka: "ადგილობრივი ღვინისა და ჭაჭის დეგუსტაცია",
      en: "Local wine & chacha tasting with Georgian feast",
      ru: "Дегустация домашнего вина и чачи на грузинском застолье",
      zh: "农家葡萄酒与恰恰酒品鉴及格鲁吉亚传统盛宴",
    },
  },
  imereti: {
    "cooking-masterclasses": {
      ka: "ქართული ტკბილეულის მომზადების მასტერკლასი",
      en: "Hands-on Georgian sweets & confectionery workshop",
      ru: "Практический мастер-класс по грузинским сладостям",
      zh: "传统格鲁吉亚甜点手工制作工坊",
    },
  },
  martvili: {
    "cooking-masterclasses": {
      ka: "მეგრული ელარჯის გაწელვის მასტერკლასი",
      en: "Megrelian elarji stretching masterclass",
      ru: "Мастер-класс по приготовлению мегрельского эларджи",
      zh: "明格列尔拉丝玉米糕 Elarji 制作大师课",
    },
    "local-family-experiences": {
      ka: "მეგრული სადილი ადგილობრივ ეთნო სახლში",
      en: "Homemade Megrelian lunch at a traditional Ethno House",
      ru: "Домашний мегрельский обед в традиционном этно-доме",
      zh: "在传统民俗农舍享用家常明格列尔午餐",
    },
    "boat-yacht-trips": {
      ka: "ნავით გასეირნება მარტვილის კანიონში",
      en: "Boat ride through emerald Martvili Canyon",
      ru: "Прогулка на лодке по изумрудному каньону Мартвили",
      zh: "乘船游览翡翠色马尔特维利峡谷",
    },
  },
  "batumi-western-georgia-6n": {
    "cooking-masterclasses": {
      ka: "ელარჯის მომზადების მასტერკლასი ლია ბებოსთან",
      en: "Elarji cooking workshop at Lia Bebo's Ethno House",
      ru: "Мастер-класс по эларджи в этно-доме бабушки Лии",
      zh: "在 Lia 奶奶的民俗之家体验 Elarji 烹饪工坊",
    },
    "wine-tasting": {
      ka: "8000-წლიანი ქვევრის ღვინის დეგუსტაცია ოჯახურ მარანში",
      en: "8,000-year qvevri wine tasting at a family marani",
      ru: "Дегустация вина из квеври в семейном марани",
      zh: "家庭酒庄 8000 年传统陶罐 Qvevri 葡萄酒品鉴",
    },
    "local-family-experiences": {
      ka: "აჭარული მარანი და სამეგრელოს ოჯახური სადილი",
      en: "Family marani feast in Adjara & Lia Bebo's Ethno House",
      ru: "Семейный марани в Аджарии и этно-дом бабушки Лии",
      zh: "阿贾拉家庭酒窖盛宴与萨梅格列罗民俗之家",
    },
  },
  "batumi-georgia-discovery-6n": {
    "cooking-masterclasses": {
      ka: "ელარჯის მომზადების მასტერკლასი ლია ბებოსთან",
      en: "Elarji cooking workshop at Lia Bebo's Ethno House",
      ru: "Мастер-класс по эларджи в этно-доме бабушки Лии",
      zh: "在 Lia 奶奶的民俗之家体验 Elarji 烹饪工坊",
    },
    "local-family-experiences": {
      ka: "სტუმრობა ლია ბებოს ტრადიციულ მეგრულ ოჯახში",
      en: "Family-hosted Megrelian lunch at Lia Bebo's Ethno House",
      ru: "Домашний обед и гостеприимство в этно-доме бабушки Лии",
      zh: "在 Lia 奶奶民俗之家体验明格列尔家庭款待",
    },
  },
  "caucasus-odyssey-12day": {
    "cooking-masterclasses": {
      ka: "მესხური კულინარია ნათიასთან და ტოლმის/ლავაშის მასტერკლასი",
      en: "Meskhetian cooking with Natia & Armenian dolma/lavash workshop",
      ru: "Месхетинская кухня у Натии и приготовление долмы и лаваша",
      zh: "Natia 梅斯赫季烹饪课及亚美尼亚 Dolma/Lavash 工坊",
    },
    "wine-tasting": {
      ka: "კახეთის საოჯახო მარანში ქვევრის ღვინის დეგუსტაცია",
      en: "Qvevri wine tasting & lunch at a Kakheti family winery",
      ru: "Дегустация вина из квеври на семейной винодельне в Кахетии",
      zh: "卡赫季家庭酒庄 Qvevri 陶罐葡萄酒品鉴",
    },
    "traditional-crafts": {
      ka: "შექის შებექეს ვიტრაჟების სახელოსნო აზერბაიჯანში",
      en: "Sheki shebeke stained-glass artisan workshop",
      ru: "Мастерская традиционных витражей шебеке в Шеки",
      zh: "阿塞拜疆舍基传统 Shebeke 彩绘窗格工匠坊",
    },
    "local-family-experiences": {
      ka: "კახეთის მეღვინე ოჯახი, მესხური ოდა და ლორის ოჯახური სადილი",
      en: "Kakheti winery family, Meskhuri Oda & Lori home-cooked lunch",
      ru: "Винная семья в Кахетии, «Месхури Ода» и обед в семье Лори",
      zh: "卡赫季酒庄家庭、Meskhuri Oda 与洛里当地家庭午餐",
    },
  },
  mountainAdjara: {
    "wine-tasting": {
      ka: "ქვევრის ღვინის დეგუსტაცია შერვაშიძის მარანში",
      en: "Qvevri tasting of Tsolikouri, Chkhaveri & Satsuri at Shervashidze Winery",
      ru: "Дегустация вин из квеври на винодельне Шервашидзе",
      zh: "Shervashidze 酒庄 Qvevri 葡萄酒品鉴",
    },
  },
  journeyCenturies: {
    "wine-tasting": {
      ka: "აჭარული რეგიონული ღვინოების დეგუსტაცია",
      en: "Regional Adjarian wine tasting & countryside lunch",
      ru: "Дегустация региональных аджарских вин",
      zh: "阿贾拉地方特色葡萄酒品鉴",
    },
    "traditional-crafts": {
      ka: "ბორჯღალოს ხეზე კვეთის ეთნოგრაფიული მუზეუმი",
      en: "Handcrafted woodcarving heritage at Borjgalo Museum",
      ru: "Традиционная резьба по дереву в музее Борджгало",
      zh: "博尔季加洛民俗博物馆传统木雕工艺",
    },
  },
  "adjara-must-see-5n": {
    "wine-tasting": {
      ka: "საოჯახო მარანი და ქვევრის ღვინის დეგუსტაცია",
      en: "Qvevri wine tasting & Adjarian dishes at a family marani",
      ru: "Дегустация местного вина в традиционном семейном марани",
      zh: "传统家庭酒窖品尝本地美酒与阿贾拉家常菜",
    },
    "local-family-experiences": {
      ka: "ოჯახური სადილი მაჭახელაში და აჭარული მარანი",
      en: "Traditional family lunch in Machakhela & family marani",
      ru: "Обед в местной семье в Мачахеле и семейный марани",
      zh: "马查赫拉当地家庭午餐及家庭酒窖体验",
    },
    "boat-yacht-trips": {
      ka: "მზის ჩასვლის იახტით გასეირნება ბათუმის ყურეში",
      en: "Evening yacht cruise across Batumi Bay",
      ru: "Вечерний круиз на яхте по Батумской бухте",
      zh: "巴统海湾日落游艇巡游",
    },
  },
  vardzia: {
    "wine-tasting": {
      ka: "კახეთის საოჯახო მარნები და ქვევრის ღვინო",
      en: "Kakheti family wineries, qvevri tasting & supra",
      ru: "Семейные винодельни Кахетии, квеври и грузинское застолье",
      zh: "卡赫季家庭酒庄、Qvevri 品鉴与格鲁吉亚盛宴",
    },
  },
  svaneti12day: {
    "wine-tasting": {
      ka: "კახეთის საოჯახო მარნები და ქვევრის ღვინო",
      en: "Kakheti family wineries, qvevri tasting & supra",
      ru: "Семейные винодельни Кахетии, квеври и грузинское застолье",
      zh: "卡赫季家庭酒庄、Qvevri 品鉴与格鲁吉亚盛宴",
    },
  },
  gomisMta: {
    "tea-experiences": {
      ka: "გურიის ჩაის პლანტაციები და 5 სახეობის ჩაის დეგუსტაცია",
      en: "Georgian tea plantation visit & 5-variety tea tasting",
      ru: "Чайные плантации и дегустация пяти сортов грузинского чая",
      zh: "探访格鲁吉亚茶园并品鉴五种本地茶",
    },
  },
  machakhela: {
    "traditional-crafts": {
      ka: "მაჭახელას ისტორიული თოფის სახელოსნო",
      en: "Historic Machakhela traditional rifle gunsmith workshop",
      ru: "Историческая оружейная мастерская ружья Мачахела",
      zh: "历史悠久的马查赫拉传统火枪工坊",
    },
    "local-family-experiences": {
      ka: "ტრადიციული აჭარული სადილი ადგილობრივ ოჯახში",
      en: "Homemade Adjarian lunch hosted by a Machakhela family",
      ru: "Домашний аджарский обед в местной семье",
      zh: "在马查赫拉当地家庭享用家常阿贾拉午餐",
    },
  },
  eveningCity: {
    "boat-yacht-trips": {
      ka: "საღამოს იახტით გასეირნება განათებულ ბათუმში",
      en: "Black Sea yacht cruise past Batumi's illuminated skyline",
      ru: "Круиз на яхте с видом на ночной Батуми со стороны моря",
      zh: "乘游艇从黑海欣赏巴统璀璨夜景",
    },
  },
};

const experienceKeywords: Record<TourExperience, readonly string[]> = {
  "horse-riding": [
    "horse",
    "horseback",
    "riding",
    "ცხენ",
    "საცხენოსნო",
    "конн",
    "верхов",
    "лошад",
    "骑马",
    "马术",
  ],
  "cooking-masterclasses": [
    "cooking",
    "masterclass",
    "culinary",
    "elarji",
    "dolma",
    "confectionery",
    "კულინარ",
    "მასტერკლას",
    "ელარჯ",
    "кулинар",
    "мастер-класс",
    "элардж",
    "долм",
    "烹饪",
    "大师课",
    "美食制作",
  ],
  "wine-tasting": [
    "wine",
    "winery",
    "qvevri",
    "marani",
    "chacha",
    "ღვინ",
    "მარან",
    "ქვევრ",
    "вино",
    "винодел",
    "квеври",
    "дегустац",
    "葡萄酒",
    "酒庄",
    "品酒",
  ],
  "tea-experiences": [
    "tea plantation",
    "tea tasting",
    "tea culture",
    "ჩაის",
    "чай",
    "茶园",
    "茶文化",
    "品茶",
  ],
  "traditional-crafts": [
    "craft",
    "artisan",
    "shebeke",
    "gun workshop",
    "woodcarv",
    "ხელსაქმ",
    "ხელოსნ",
    "შებექე",
    "თოფის სახელოსნ",
    "რეწვა",
    "ремесл",
    "оружейн",
    "шебеке",
    "手工艺",
    "工坊",
    "彩窗",
  ],
  "local-family-experiences": [
    "local family",
    "family lunch",
    "family home",
    "ethno house",
    "ადგილობრივ ოჯახ",
    "ოჯახში",
    "ეთნო სახლ",
    "местн",
    "в гостях у семь",
    "этно",
    "当地家庭",
    "民俗农舍",
  ],
  "jeep-adventures": [
    "jeep",
    "wrangler",
    "off-road",
    "ჯიპ",
    "джип",
    "внедорож",
    "吉普",
    "越野",
  ],
  "boat-yacht-trips": [
    "yacht",
    "boat ride",
    "boat trip",
    "canyon boat",
    "cruise",
    "იახტ",
    "ნავით",
    "კრუიზ",
    "яхт",
    "на лодк",
    "катер",
    "游艇",
    "游船",
    "乘船",
  ],
};

function collectTourSearchText(tour: StoredTourRecord): string {
  const parts: string[] = [];

  for (const locale of routing.locales) {
    const c = tour.content[locale];
    if (!c) continue;
    parts.push(c.title, c.routeLabel, c.subtitle ?? "");
    parts.push(...c.outline, ...c.includes, ...(c.highlights ?? []));
    for (const section of c.sections) {
      parts.push(section.title);
      for (const day of section.days) {
        parts.push(day.label, day.description);
      }
    }
  }

  return parts.join(" ").toLowerCase();
}

export function tourMatchesExperience(
  tour: StoredTourRecord,
  experience: TourExperience,
): boolean {
  const mapped = tourExperiencesById[tour.id];
  if (mapped !== undefined) {
    return mapped.includes(experience);
  }

  const text = collectTourSearchText(tour);
  return experienceKeywords[experience].some((keyword) =>
    text.includes(keyword),
  );
}

export function filterToursByExperience(
  tours: StoredTourRecord[],
  experience: TourExperience,
): StoredTourRecord[] {
  return tours.filter((tour) => tourMatchesExperience(tour, experience));
}

export function getExperienceCardImage(
  experience: TourExperience,
  matchingTours: StoredTourRecord[],
): string {
  const preferredTourId = experiencePrimaryTourIds[experience];
  if (preferredTourId) {
    const preferredTour = matchingTours.find(
      (tour) => tour.id === preferredTourId,
    );
    const valid = preferredTour
      ? getValidCatalogImages(preferredTour.images)
      : [];
    if (valid.length > 0) {
      return valid[0];
    }
  }

  return experienceFallbackImages[experience];
}

export function getTourExperienceHighlight(
  tourId: string,
  experience: TourExperience,
  locale: AppLocale,
): string | undefined {
  const localized = tourExperienceHighlights[tourId]?.[experience];
  return localized?.[locale] ?? localized?.en;
}

export function buildExperienceHighlightMap(
  tours: StoredTourRecord[],
  experience: TourExperience,
  locale: AppLocale,
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const tour of tours) {
    const highlight = getTourExperienceHighlight(tour.id, experience, locale);
    if (highlight) {
      map[tour.id] = highlight;
    }
  }
  return map;
}
