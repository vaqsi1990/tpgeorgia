import type { TourContent } from "@/data/tour-content";
import type { AppLocale } from "@/i18n/routing";
import type { StoredTourInput } from "@/lib/admin-types";

export const adjaraForestHorsebackTourId = "adjara-forest-horseback";

const contentByLocale: Record<AppLocale, TourContent> = {
  ka: {
    title: "საცხენოსნო თავგადასავალი აჭარის ტყეებში",
    routeLabel: "აჭარა · ხელვაჩაური · მახო",
    subtitle:
      "აღმოაჩინეთ აჭარის ბუნება განსხვავებული პერსპექტივიდან! ბათუმთან ახლოს, ქალაქის ხმაურისგან მოშორებით, გელოდებათ ცხენით გასეირნება ტყის ბილიკებზე, ულამაზესი პანორამული ხედები და მშვიდი გარემო.\n\nშესანიშნავი შესაძლებლობაა ბუნების მოყვარულებისთვის, ოჯახებისთვის, მეგობრებისთვის და მათთვის, ვისაც მოგზაურობისას ახალი გამოცდილების მიღება სურს.",
    outline: [
      "ზოგჯერ ქალაქის აღმოსაჩენად საუკეთესო გზა მის საზღვრებს გასცდე.",
      "შეანელეთ ტემპი, ჩაისუნთქეთ ტყის სუფთა ჰაერი და აღმოაჩინეთ ბათუმი სრულიად განსხვავებული რაკურსით.",
    ],
    sections: [
      {
        title: "ტურის აღწერა",
        days: [
          {
            label: "ბუნება და პანორამული ხედები",
            description:
              "ბათუმის მიღმა სულ სხვა სამყარო გელოდებათ - მწვანე ტყეები, მშვიდი ბილიკები და ქალაქის ულამაზესი პანორამული ხედები.\nაღმოაჩინეთ აჭარის ბუნება ცხენზე ამხედრებულმა, მოშორდით ქალაქის ხმაურს და ისიამოვნეთ განსაკუთრებული გამოცდილებით ბუნებასთან სრულ ჰარმონიაში.",
          },
          {
            label: "პრაქტიკული ინფორმაცია",
            description:
              "მარშრუტი: აჭარა · ხელვაჩაური · მახო\nხანგრძლივობა: 30 წუთი / 1 საათი\nღირებულება: 70 ლარიდან (1 საათი - 100 ლარიდან / 1 ადამიანი)\nდაწყება: შეთანხმებით\nმინიმალური ჯგუფი: 1 ადამიანი / მაქს. 12 ადამიანი",
          },
        ],
      },
      {
        title: "რატომ უნდა აირჩიოთ ეს გამოცდილება?",
        days: [
          {
            label: "",
            description:
              "ბათუმთან ასე ახლოს ბუნებაში ცხენით გასეირნების შესაძლებლობა განსაკუთრებულად მიმზიდველია. ქალაქიდან შორს წასვლისა და ხანგრძლივი მგზავრობის გარეშე შეგიძლიათ აღმოჩნდეთ სრულიად განსხვავებულ გარემოში მწვანე ტყეებში, მშვიდ ბუნებასა და ულამაზეს პანორამულ ხედებს შორის.",
          },
        ],
      },
    ],
    includes: [
      "ცხენით გასეირნება აჭარის ტყის ბილიკებზე (30 წუთი / 1 საათი)",
      "ჯგუფი: 1-დან 12 ადამიანამდე",
      "დაწყების დრო შეთანხმებით",
    ],
    highlights: [
      "მწვანე ტყეები და მშვიდი ბილიკები ბათუმთან ახლოს",
      "ბათუმის ულამაზესი პანორამული ხედები",
      "იდეალურია ოჯახებისთვის, მეგობრებისთვის და ბუნების მოყვარულებისთვის",
    ],
    clothingNote:
      "ტრანსფერი ბათუმიდან შესაძლებელია დამატებითი საფასურით. ღირებულება განისაზღვრება თქვენი ადგილმდებარეობის მიხედვით.",
  },
  en: {
    title: "Horseback Adventure in the Forests of Adjara",
    routeLabel: "Adjara · Khelvachauri · Makho",
    subtitle:
      "Discover the natural beauty of Adjara from a different perspective! Just outside Batumi, away from the hustle and bustle of the city, enjoy horseback riding along scenic forest trails, breathtaking panoramic views, and peaceful natural surroundings.\n\nA perfect experience for nature lovers, families, friends, and anyone looking for something different during their travels.",
    outline: [
      "Sometimes, the best way to discover a city is to venture beyond its borders.",
      "Slow down, breathe in the fresh forest air, and discover Batumi from an entirely different perspective.",
    ],
    sections: [
      {
        title: "Tour Description",
        days: [
          {
            label: "Forest Trails & Panoramic Views",
            description:
              "Beyond Batumi, a completely different world awaits - lush green forests, peaceful trails, and breathtaking panoramic views of the city.\nExplore the natural beauty of Adjara on horseback, escape the city noise, and enjoy a memorable experience in harmony with nature.",
          },
          {
            label: "Practical Information",
            description:
              "Route: Adjara · Khelvachauri · Makho\nDuration: 30 minutes / 1 hour\nPrice: From 100 GEL per person (30 min option from 70 GEL)\nStarting time: By arrangement\nGroup size: Minimum 1 / Maximum 12 participants",
          },
        ],
      },
      {
        title: "Why Choose This Experience?",
        days: [
          {
            label: "",
            description:
              "The opportunity to enjoy horseback riding in nature so close to Batumi makes this experience truly special. Without travelling far or spending hours on the road, you can immerse yourself in a completely different environment, surrounded by lush green forests, peaceful natural landscapes, and stunning panoramic views.",
          },
        ],
      },
    ],
    includes: [
      "Horseback riding along scenic Adjara forest trails (30 minutes / 1 hour)",
      "Group size: 1 to 12 participants",
      "Flexible starting time by arrangement",
    ],
    highlights: [
      "Lush green forests and peaceful trails just outside Batumi",
      "Breathtaking panoramic views of Batumi and Adjara",
      "Ideal for families, friends, and nature lovers",
    ],
    clothingNote:
      "Transfer from Batumi is available upon request at an additional cost, depending on your pick-up location.",
  },
  ru: {
    title: "Конное приключение в лесах Аджарии",
    routeLabel: "Аджария · Хелвачаури · Махо",
    subtitle:
      "Откройте для себя природу Аджарии с совершенно другой стороны! Совсем недалеко от Батуми, вдали от городской суеты, вас ждёт конная прогулка по живописным лесным тропам, великолепные панорамные виды и атмосфера спокойствия.\n\nЭто прекрасная возможность для любителей природы, семей, компаний друзей и всех, кто стремится получить новые впечатления во время путешествия.",
    outline: [
      "Иногда лучший способ открыть для себя город - выехать за его пределы.",
      "Замедлите темп, вдохните свежий лесной воздух и взгляните на Батуми с совершенно другого ракурса.",
    ],
    sections: [
      {
        title: "Описание тура",
        days: [
          {
            label: "Лесные тропы и панорамные виды",
            description:
              "За пределами Батуми вас ждёт совершенно другой мир - зелёные леса, тихие тропы и великолепные панорамные виды на город.\nОткройте для себя красоту природы Аджарии верхом на лошади, отвлекитесь от городской суеты и насладитесь незабываемыми моментами в гармонии с природой.",
          },
          {
            label: "Практическая информация",
            description:
              "Маршрут: Аджария · Хелвачаури · Махо\nПродолжительность: 30 минут / 1 час\nСтоимость: от 70 GEL с человека (1 час - от 100 GEL с человека)\nВремя начала: по согласованию\nРазмер группы: от 1 до 12 человек",
          },
        ],
      },
      {
        title: "Почему стоит выбрать это приключение?",
        days: [
          {
            label: "",
            description:
              "Возможность насладиться конной прогулкой на природе в непосредственной близости от Батуми делает этот маршрут особенно привлекательным. Без длительных переездов и необходимости уезжать далеко от города вы сможете оказаться в совершенно другой атмосфере среди зелёных лесов, живописных пейзажей и великолепных панорамных видов.",
          },
        ],
      },
    ],
    includes: [
      "Конная прогулка по живописным лесным тропам Аджарии (30 минут / 1 час)",
      "Размер группы: от 1 до 12 человек",
      "Время начала по согласованию",
    ],
    highlights: [
      "Зелёные леса и тихие тропы совсем рядом с Батуми",
      "Великолепные панорамные виды на Батуми и Аджарию",
      "Подходит для семей, компаний друзей и любителей природы",
    ],
    clothingNote:
      "Трансфер из Батуми предоставляется по запросу за дополнительную плату. Стоимость зависит от места вашего отправления.",
  },
  zh: {
    title: "阿贾拉森林骑马探险",
    routeLabel: "阿贾拉 · 赫尔瓦乔里 · 马霍",
    subtitle:
      "从全新视角发现阿贾拉的自然之美！就在巴统郊外，远离城市喧嚣，沿着风景如画的森林小径骑马漫游，尽享令人屏息的全景视野与宁静自然。\n\n非常适合自然爱好者、家庭、朋友以及所有希望在旅途中收获独特体验的旅行者。",
    outline: [
      "有时候，探索一座城市的最佳方式就是走出它的边界。",
      "放慢脚步，呼吸清新的森林空气，从截然不同的角度发现巴统。",
    ],
    sections: [
      {
        title: "行程介绍",
        days: [
          {
            label: "森林小径与全景风光",
            description:
              "走出巴统，一个截然不同的世界在等待着您 - 葱郁的绿色森林、宁静的小径以及令人赞叹的城市全景。\n骑马探索阿贾拉的自然之美，远离城市喧嚣，在与自然和谐相融中享受难忘体验。",
          },
          {
            label: "实用信息",
            description:
              "路线：阿贾拉 · 赫尔瓦乔里 · 马霍\n时长：30 分钟 / 1 小时\n价格：每人 100 拉里起（30 分钟体验 70 拉里起）\n出发时间：按预约协商\n团队人数：最少 1 人 / 最多 12 人",
          },
        ],
      },
      {
        title: "为什么选择这次体验？",
        days: [
          {
            label: "",
            description:
              "在距离巴统如此之近的大自然中享受骑马乐趣，使这项体验格外特别。无需长途跋涉或在路上花费数小时，您即可沉浸在截然不同的环境中，置身于葱郁森林、宁静自然风光与壮丽全景之间。",
          },
        ],
      },
    ],
    includes: [
      "阿贾拉森林风景小径骑马体验（30 分钟 / 1 小时）",
      "团队规模：1 至 12 人",
      "灵活出发时间（按预约协商）",
    ],
    highlights: [
      "紧邻巴统的葱郁森林与宁静小径",
      "巴统与阿贾拉的壮丽全景视野",
      "适合家庭、朋友及自然爱好者",
    ],
    clothingNote:
      "可按需提供巴统往返接送服务，需另行付费，具体费用根据您的接送地点而定。",
  },
};

export function buildAdjaraForestHorsebackTourInput(): StoredTourInput & {
  id: string;
} {
  return {
    id: adjaraForestHorsebackTourId,
    destinations: ["batumi"],
    meta: {
      durationKey: "1hour",
      priceFrom: 100,
      minPeople: 1,
      popular: false,
      exclusive: false,
    },
    images: [],
    content: contentByLocale,
  };
}
