import type { ClientInput, PlaceData } from "./schemas.ts";

const PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const PLACES_DETAILS_BASE = "https://places.googleapis.com/v1/places/";

const TEXT_SEARCH_FIELD_MASK = "places.id,places.displayName,places.formattedAddress";

const DETAILS_FIELD_MASK = [
  "id",
  "displayName",
  "formattedAddress",
  "location",
  "rating",
  "userRatingCount",
  "reviews",
  "businessStatus",
  "websiteUri",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "regularOpeningHours",
  "googleMapsUri",
  "types",
  "primaryType",
  "editorialSummary",
].join(",");

/**
 * Two-pass Places lookup: Text Search → Place Details.
 * Returns a normalized PlaceData object. If GOOGLE_PLACES_API_KEY is missing,
 * logs a warning and returns an empty PlaceData so the rest of the pipeline can run.
 */
export async function fetchGooglePlace(client: ClientInput): Promise<PlaceData> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    console.warn("⚠ GOOGLE_PLACES_API_KEY not set — skipping Places lookup. Pipeline will run with empty place data.");
    return { reviews: [], openingHours: [], types: [] };
  }

  const query = `${client.name} ${client.location}`;
  const placeId = await textSearch(query, apiKey);
  if (!placeId) {
    console.warn(`⚠ No Place ID found for query "${query}". Continuing with empty place data.`);
    return { reviews: [], openingHours: [], types: [] };
  }

  const details = await placeDetails(placeId, apiKey);
  return normalizePlaceDetails(details, placeId);
}

async function textSearch(query: string, apiKey: string): Promise<string | null> {
  const res = await fetch(PLACES_TEXT_SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": TEXT_SEARCH_FIELD_MASK,
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: 1 }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places Text Search failed (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = (await res.json()) as { places?: Array<{ id?: string }> };
  return data.places?.[0]?.id ?? null;
}

async function placeDetails(placeId: string, apiKey: string): Promise<RawPlaceDetails> {
  const res = await fetch(`${PLACES_DETAILS_BASE}${placeId}`, {
    method: "GET",
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": DETAILS_FIELD_MASK,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places Details failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return (await res.json()) as RawPlaceDetails;
}

interface RawPlaceDetails {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  reviews?: Array<{
    name?: string;
    relativePublishTimeDescription?: string;
    publishTime?: string;
    rating?: number;
    text?: { text?: string };
    authorAttribution?: { displayName?: string };
  }>;
  businessStatus?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  googleMapsUri?: string;
  types?: string[];
  primaryType?: string;
  editorialSummary?: { text?: string };
}

function normalizePlaceDetails(d: RawPlaceDetails, placeId: string): PlaceData {
  return {
    placeId,
    name: d.displayName?.text,
    formattedAddress: d.formattedAddress,
    location: d.location ? { lat: d.location.latitude, lng: d.location.longitude } : undefined,
    rating: d.rating,
    reviewCount: d.userRatingCount,
    reviews: (d.reviews ?? []).slice(0, 6).map((r) => ({
      authorName: r.authorAttribution?.displayName,
      rating: r.rating,
      text: r.text?.text,
      publishedTime: r.publishTime,
      relativeTime: r.relativePublishTimeDescription,
    })),
    businessStatus: d.businessStatus,
    website: d.websiteUri,
    phone: d.nationalPhoneNumber ?? d.internationalPhoneNumber,
    openingHours: d.regularOpeningHours?.weekdayDescriptions ?? [],
    googleMapsUri: d.googleMapsUri,
    primaryType: d.primaryType,
    types: d.types ?? [],
    editorialSummary: d.editorialSummary?.text,
  };
}
