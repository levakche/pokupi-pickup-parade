import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { foodPages } from "@/lib/food-categories";
import { CategoryPage } from "@/components/category-page";

export const Route = createFileRoute("/kategorija/$category")({
  validateSearch: z.object({ city: z.string().optional(), address: z.string().optional(), q: z.string().optional(), open: z.boolean().optional(), sort: z.string().optional(), cuisine: z.string().optional(), food: z.string().optional(), dietary: z.string().optional(), mode: z.string().optional(), type: z.string().optional() }),
  beforeLoad: ({ params }) => {
    if (params.category !== "sve" && !foodPages.some((item) => item.slug === params.category)) throw notFound();
  },
  head: ({ params }) => {
    const title = `${foodPages.find((item) => item.slug === params.category)?.label ?? "Otkrij"} | Pokupi`;
    const description = "Pronađi lokalne restorane i jela za naručivanje i preuzimanje.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: CategoryPage,
});