import { revalidatePath } from "next/cache";

export function revalidateTours(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/tours", "page");
  revalidatePath("/[locale]/tours/[destination]", "page");
  revalidatePath("/[locale]/experiences", "page");
  revalidatePath("/[locale]/experiences/[experience]", "page");
  revalidatePath("/sitemap.xml");
}

export function revalidateExcursions(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/excursions", "page");
  revalidatePath("/[locale]/excursions/[id]", "page");
  revalidatePath("/sitemap.xml");
}

export function revalidatePlaces(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/places", "page");
  revalidatePath("/[locale]/places/[place]", "page");
  revalidatePath("/[locale]/places/[place]/[attraction]", "page");
  revalidatePath("/sitemap.xml");
}

export function revalidateBlog(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/blog", "page");
  revalidatePath("/[locale]/blog/[id]", "page");
  revalidatePath("/sitemap.xml");
}

export function revalidateReviews(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/tours", "page");
  revalidatePath("/[locale]/tours/[destination]", "page");
  revalidatePath("/[locale]/excursions", "page");
  revalidatePath("/[locale]/excursions/[id]", "page");
  revalidatePath("/[locale]/experiences/[experience]", "page");
}

export function revalidateSuggestions(): void {
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/places", "page");
}
