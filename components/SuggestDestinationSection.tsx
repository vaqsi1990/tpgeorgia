"use client";

import { georgiaMapRegions } from "@/data/georgia-map";
import type { PublicDestinationSuggestion } from "@/lib/suggestion-db";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import {
  FaCheckCircle,
  FaCompass,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaThumbsUp,
} from "react-icons/fa";

const SuggestionPinMap = dynamic(
  () => import("@/components/SuggestionPinMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[240px] w-full animate-pulse rounded-xl border border-[#0f4f4f]/15 bg-[#e6f2ef]/70" />
    ),
  },
);

const VOTED_STORAGE_KEY = "tpgeorgia-voted-suggestions";
const VOTED_EVENT = "tpgeorgia-voted-suggestions-change";
const EMPTY_VOTED: string[] = [];
let cachedVotedRaw: string | null = "__UNINIT__";
let cachedVoted: string[] = EMPTY_VOTED;

function readVotedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(VOTED_STORAGE_KEY);
    if (raw === cachedVotedRaw) return cachedVoted;
    cachedVotedRaw = raw;
    if (!raw) {
      cachedVoted = EMPTY_VOTED;
      return cachedVoted;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedVoted = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : EMPTY_VOTED;
    return cachedVoted;
  } catch {
    return cachedVoted;
  }
}

function markVoted(id: string) {
  try {
    const current = readVotedIds();
    if (current.includes(id)) return;
    const next = [...current, id];
    const serialized = JSON.stringify(next);
    cachedVotedRaw = serialized;
    cachedVoted = next;
    window.localStorage.setItem(VOTED_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(VOTED_EVENT));
  } catch {
    // Ignore storage errors.
  }
}

function subscribeVoted(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === VOTED_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(VOTED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(VOTED_EVENT, callback);
  };
}

function getVotedSnapshot(): string[] {
  return readVotedIds();
}

function getServerVotedSnapshot(): string[] {
  return EMPTY_VOTED;
}

const startCityOptions = ["batumi", "kutaisi", "tbilisi", "any"] as const;

type SuggestDestinationSectionProps = {
  initialSuggestions: PublicDestinationSuggestion[];
  className?: string;
};

export default function SuggestDestinationSection({
  initialSuggestions,
  className = "",
}: SuggestDestinationSectionProps) {
  const t = useTranslations("SuggestDestination");
  const tMap = useTranslations("GeorgiaMap");
  const locale = useLocale();
  const votedIds = useSyncExternalStore(
    subscribeVoted,
    getVotedSnapshot,
    getServerVotedSnapshot,
  );

  const [suggestions, setSuggestions] =
    useState<PublicDestinationSuggestion[]>(initialSuggestions);
  const [filter, setFilter] = useState<"all" | "tour" | "excursion">("all");
  const [votingId, setVotingId] = useState<string | null>(null);

  const [kind, setKind] = useState<"tour" | "excursion">("tour");
  const [region, setRegion] = useState<string>("svaneti");
  const [locationName, setLocationName] = useState("");
  const [startCity, setStartCity] = useState<string>("batumi");
  const [showPinMap, setShowPinMap] = useState(false);
  const [pinCoords, setPinCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [description, setDescription] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  const filteredSuggestions = suggestions.filter(
    (item) => filter === "all" || item.kind === filter,
  );

  function resolveRegionLabel(regionKey: string): string {
    const found = georgiaMapRegions.find((r) => r.id === regionKey);
    if (found) return tMap(`regions.${found.id}.name`);
    return t("otherRegion");
  }

  function resolveStartCityKey(
    value: string,
  ): (typeof startCityOptions)[number] {
    const found = startCityOptions.find((city) => city === value);
    return found ?? "any";
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!locationName.trim() || !description.trim() || !authorName.trim()) {
      setSubmitState("error");
      return;
    }

    setSubmitState("submitting");
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          region,
          locationName: locationName.trim(),
          startCity,
          description: description.trim(),
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim() || null,
          mapLat: pinCoords?.lat ?? null,
          mapLng: pinCoords?.lng ?? null,
          locale,
        }),
      });

      if (!response.ok) {
        setSubmitState("error");
        return;
      }

      const data = (await response.json()) as {
        suggestion?: PublicDestinationSuggestion;
      };
      if (data.suggestion) {
        const created = data.suggestion;
        setSuggestions((prev) => [created, ...prev]);
        markVoted(created.id);
      }

      setSubmitState("success");
      setLocationName("");
      setDescription("");
      setAuthorName("");
      setAuthorEmail("");
      setPinCoords(null);
      setShowPinMap(false);
    } catch {
      setSubmitState("error");
    }
  }

  async function handleUpvote(id: string) {
    if (votedIds.includes(id) || votingId === id) return;
    setVotingId(id);
    try {
      const response = await fetch(`/api/suggestions/${id}/vote`, {
        method: "POST",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { votes?: number };
      if (typeof data.votes === "number") {
        setSuggestions((prev) =>
          prev
            .map((item) =>
              item.id === id ? { ...item, votes: data.votes as number } : item,
            )
            .sort((a, b) => b.votes - a.votes),
        );
        markVoted(id);
      }
    } finally {
      setVotingId(null);
    }
  }

  return (
    <section
      id="suggest-destination"
      aria-label={t("title")}
      className={`mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 ${className}`}
    >
      <div className="rounded-[2rem] border border-black/10 bg-gradient-to-br from-[#fafcfb] via-white to-[#f0faf7] p-5 shadow-[0_14px_44px_rgba(15,79,79,0.08)] sm:p-8 lg:p-10">
        <div className="mb-7 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/25 bg-[#DC2626]/10 px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wide text-[#991B1B]">
            <FaCompass className="size-3.5" aria-hidden />
            {t("badge")}
          </span>
          <h2 className="mt-2.5 font-afacad text-3xl font-semibold tracking-tight text-black sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-black/75 sm:text-[17px]">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_28px_rgba(15,79,79,0.06)] sm:p-6"
          >
            <div>
              <p className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-black/65">
                {t("kindLabel")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["tour", "excursion"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setKind(option)}
                    aria-pressed={kind === option}
                    className={`rounded-xl border py-2.5 text-[14px] font-semibold transition-colors ${
                      kind === option
                        ? "border-[#991B1B] bg-[#DC2626] text-white"
                        : "border-black/15 bg-[#fafcfb] text-black hover:border-[#0f4f4f]/40"
                    }`}
                  >
                    {t(`kinds.${option}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="suggest-region"
                  className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
                >
                  {t("regionLabel")}
                </label>
                <select
                  id="suggest-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-xl border border-black/15 bg-[#fafcfb] px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626] focus:bg-white"
                >
                  {georgiaMapRegions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {tMap(`regions.${r.id}.name`)}
                    </option>
                  ))}
                  <option value="other">{t("otherRegion")}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="suggest-start-city"
                  className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
                >
                  {t("startCityLabel")}
                </label>
                <select
                  id="suggest-start-city"
                  value={startCity}
                  onChange={(e) => setStartCity(e.target.value)}
                  className="w-full rounded-xl border border-black/15 bg-[#fafcfb] px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626] focus:bg-white"
                >
                  {startCityOptions.map((city) => (
                    <option key={city} value={city}>
                      {t(`startCities.${city}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="suggest-location"
                className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
              >
                {t("locationLabel")}
              </label>
              <input
                id="suggest-location"
                type="text"
                required
                value={locationName}
                onChange={(e) => {
                  setLocationName(e.target.value);
                  setSubmitState("idle");
                }}
                placeholder={t("locationPlaceholder")}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowPinMap((prev) => !prev)}
                  aria-expanded={showPinMap}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0f4f4f]/30 bg-[#0f4f4f]/[0.05] px-3.5 py-2 text-[13px] font-semibold text-[#0f4f4f] transition-colors hover:bg-[#0f4f4f]/10"
                >
                  <FaMapMarkerAlt className="size-3.5 text-[#DC2626]" aria-hidden />
                  <span>
                    {pinCoords
                      ? t("mapPinSelected", {
                          lat: pinCoords.lat,
                          lng: pinCoords.lng,
                        })
                      : t("mapPinToggle")}
                  </span>
                </button>
                {pinCoords ? (
                  <button
                    type="button"
                    onClick={() => setPinCoords(null)}
                    className="text-[12px] font-semibold text-black/60 hover:text-[#DC2626]"
                  >
                    {t("clearPin")}
                  </button>
                ) : null}
              </div>

              {showPinMap ? (
                <div className="space-y-1.5">
                  <p className="text-[12px] text-black/65">{t("mapPinHint")}</p>
                  <SuggestionPinMap
                    lat={pinCoords?.lat ?? null}
                    lng={pinCoords?.lng ?? null}
                    onPick={(lat, lng) => setPinCoords({ lat, lng })}
                  />
                </div>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="suggest-description"
                className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
              >
                {t("descriptionLabel")}
              </label>
              <textarea
                id="suggest-description"
                rows={3}
                required
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setSubmitState("idle");
                }}
                placeholder={t("descriptionPlaceholder")}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="suggest-name"
                  className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
                >
                  {t("nameLabel")}
                </label>
                <input
                  id="suggest-name"
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => {
                    setAuthorName(e.target.value);
                    setSubmitState("idle");
                  }}
                  placeholder={t("namePlaceholder")}
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label
                  htmlFor="suggest-email"
                  className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-black/65"
                >
                  {t("emailLabel")}
                </label>
                <input
                  id="suggest-email"
                  type="email"
                  value={authorEmail}
                  onChange={(e) => {
                    setAuthorEmail(e.target.value);
                    setSubmitState("idle");
                  }}
                  placeholder={t("emailPlaceholder")}
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            {submitState === "success" ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#0f4f4f]/25 bg-[#0f4f4f]/10 px-4 py-3 text-[14px] text-[#0f4f4f]">
                <FaCheckCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <div>
                  <p className="font-semibold">{t("successTitle")}</p>
                  <p className="text-[13px] text-[#0f4f4f]/85">
                    {t("successBody")}
                  </p>
                </div>
              </div>
            ) : null}

            {submitState === "error" ? (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-[13px] font-medium text-red-700">
                {t("error")}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitState === "submitting"}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-3 text-[16px] font-semibold text-white shadow-[0_4px_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
            >
              <FaPaperPlane className="size-4" aria-hidden />
              <span>
                {submitState === "submitting" ? t("submitting") : t("submitCta")}
              </span>
            </button>
          </form>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-afacad text-2xl font-semibold text-black">
                  {t("communityTitle")}
                </h3>
                <p className="text-[14px] text-black/65">
                  {t("communitySubtitle")}
                </p>
              </div>
              <div className="flex gap-1.5 rounded-full border border-black/10 bg-white p-1">
                {(
                  [
                    { key: "all", label: t("filterAll") },
                    { key: "tour", label: t("filterTours") },
                    { key: "excursion", label: t("filterExcursions") },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    aria-pressed={filter === tab.key}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                      filter === tab.key
                        ? "bg-[#0f4f4f] text-white"
                        : "text-black/70 hover:bg-black/5"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredSuggestions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/15 bg-white/80 px-6 py-12 text-center">
                <FaMapMarkerAlt
                  className="mx-auto size-9 text-[#0f4f4f]/45"
                  aria-hidden
                />
                <p className="mt-3 font-afacad text-xl font-semibold text-black">
                  {t("emptyTitle")}
                </p>
                <p className="mx-auto mt-1 max-w-md text-[14px] text-black/65">
                  {t("emptyBody")}
                </p>
              </div>
            ) : (
              <ul className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                {filteredSuggestions.map((item) => {
                  const hasVoted = votedIds.includes(item.id);
                  return (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_4px_18px_rgba(15,79,79,0.05)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-[#38ab8a]/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#0f4f4f]">
                              {t(`kinds.${item.kind}`)}
                            </span>
                            <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-black/75">
                              {resolveRegionLabel(item.region)}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.status === "added"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : item.status === "planned"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-black/[0.04] text-black/65"
                              }`}
                            >
                              {t(`statuses.${item.status}`)}
                            </span>
                            {item.mapLat !== null && item.mapLng !== null ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DC2626]/10 px-2 py-0.5 text-[11px] font-medium text-[#991B1B]">
                                <FaMapMarkerAlt className="size-2.5" aria-hidden />
                                {t("pinnedBadge")}
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-1.5 font-afacad text-xl font-semibold text-black">
                            {item.locationName}
                          </p>
                          <p className="mt-1 text-[14px] leading-relaxed text-black/75">
                            {item.description}
                          </p>
                          <p className="mt-2 text-[12px] text-black/50">
                            {item.authorName} ·{" "}
                            {t(`startCities.${resolveStartCityKey(item.startCity)}`)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleUpvote(item.id)}
                          disabled={hasVoted || votingId === item.id}
                          aria-pressed={hasVoted}
                          aria-label={`${hasVoted ? t("votedCta") : t("voteCta")} — ${item.locationName}`}
                          className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors ${
                            hasVoted
                              ? "border-[#0f4f4f] bg-[#0f4f4f] text-white"
                              : "border-black/15 bg-[#fafcfb] text-black hover:border-[#DC2626] hover:text-[#DC2626]"
                          }`}
                        >
                          <FaThumbsUp className="size-3.5" aria-hidden />
                          <span className="mt-1 text-[13px] font-bold tabular-nums">
                            {t("votesCount", { count: item.votes })}
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
