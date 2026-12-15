export type GeorgiaMapRegionId =
  | "adjara"
  | "guria"
  | "samegrelo"
  | "imereti"
  | "svaneti"
  | "racha"
  | "goderdzi"
  | "tbilisi"
  | "kazbegi"
  | "kakheti";

export type GeorgiaMapRegion = {
  id: GeorgiaMapRegionId;
  lat: number;
  lng: number;
  hubLat: number;
  hubLng: number;
  fromBatumi: string;
  fromKutaisi: string;
  fromTbilisi: string;
  placeHref?: string;
  toursHref: string;
};

export const GEORGIA_CENTER: [number, number] = [42.18, 43.35];

export const GEORGIA_BOUNDS: [[number, number], [number, number]] = [
  [40.85, 39.85],
  [43.65, 46.9],
];

// Real departure hubs: Batumi, Kutaisi, Tbilisi
const HUB_BATUMI: [number, number] = [41.6168, 41.6367];
const HUB_KUTAISI: [number, number] = [42.2679, 42.6946];
const HUB_TBILISI: [number, number] = [41.7151, 44.8271];

export const georgiaMapRegions: readonly GeorgiaMapRegion[] = [
  {
    id: "adjara",
    lat: 41.6168,
    lng: 41.6367,
    hubLat: HUB_BATUMI[0],
    hubLng: HUB_BATUMI[1],
    fromBatumi: "0–45 min",
    fromKutaisi: "2h 15m",
    fromTbilisi: "5h 30m",
    placeHref: "/places/adjara",
    toursHref: "/tours/batumi",
  },
  {
    id: "guria",
    lat: 41.9261,
    lng: 42.0067,
    hubLat: HUB_BATUMI[0],
    hubLng: HUB_BATUMI[1],
    fromBatumi: "1h 05m",
    fromKutaisi: "1h 30m",
    fromTbilisi: "4h 40m",
    placeHref: "/places/guria",
    toursHref: "/tours/batumi",
  },
  {
    id: "samegrelo",
    lat: 42.4419,
    lng: 42.3774,
    hubLat: HUB_BATUMI[0],
    hubLng: HUB_BATUMI[1],
    fromBatumi: "2h 15m",
    fromKutaisi: "1h 10m",
    fromTbilisi: "4h 30m",
    placeHref: "/places/samegrelo",
    toursHref: "/tours/batumi",
  },
  {
    id: "svaneti",
    lat: 43.0458,
    lng: 42.7278,
    hubLat: HUB_KUTAISI[0],
    hubLng: HUB_KUTAISI[1],
    fromBatumi: "5h 30m",
    fromKutaisi: "4h 00m",
    fromTbilisi: "7h 30m",
    toursHref: "/tours/batumi",
  },
  {
    id: "goderdzi",
    lat: 41.6364,
    lng: 42.5172,
    hubLat: HUB_BATUMI[0],
    hubLng: HUB_BATUMI[1],
    fromBatumi: "2h 30m",
    fromKutaisi: "3h 15m",
    fromTbilisi: "4h 30m",
    toursHref: "/winter",
  },
  {
    id: "imereti",
    lat: 42.2679,
    lng: 42.6946,
    hubLat: HUB_KUTAISI[0],
    hubLng: HUB_KUTAISI[1],
    fromBatumi: "2h 15m",
    fromKutaisi: "20–60 min",
    fromTbilisi: "3h 20m",
    toursHref: "/tours/kutaisi",
  },
  {
    id: "racha",
    lat: 42.5194,
    lng: 43.1619,
    hubLat: HUB_KUTAISI[0],
    hubLng: HUB_KUTAISI[1],
    fromBatumi: "4h 00m",
    fromKutaisi: "1h 50m",
    fromTbilisi: "4h 15m",
    toursHref: "/tours/batumi",
  },
  {
    id: "kazbegi",
    lat: 42.6594,
    lng: 44.6431,
    hubLat: HUB_TBILISI[0],
    hubLng: HUB_TBILISI[1],
    fromBatumi: "7h 30m",
    fromKutaisi: "5h 15m",
    fromTbilisi: "3h 00m",
    toursHref: "/tours/tbilisi",
  },
  {
    id: "tbilisi",
    lat: 41.7151,
    lng: 44.8271,
    hubLat: HUB_TBILISI[0],
    hubLng: HUB_TBILISI[1],
    fromBatumi: "5h 30m",
    fromKutaisi: "3h 20m",
    fromTbilisi: "0–40 min",
    placeHref: "/places/tbilisi",
    toursHref: "/tours/tbilisi",
  },
  {
    id: "kakheti",
    lat: 41.6186,
    lng: 45.9219,
    hubLat: HUB_TBILISI[0],
    hubLng: HUB_TBILISI[1],
    fromBatumi: "7h 00m",
    fromKutaisi: "5h 00m",
    fromTbilisi: "1h 45m",
    toursHref: "/tours/tbilisi",
  },
];
