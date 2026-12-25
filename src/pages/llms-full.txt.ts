import type { APIRoute } from "astro";
import { fullText } from "../lib/docs/plain";

export const GET: APIRoute = ({ site }) =>
  new Response(fullText(site) + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
