import type { APIRoute } from "astro";
import { shortText } from "../lib/docs/plain";

export const GET: APIRoute = ({ site }) =>
  new Response(shortText(site) + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
