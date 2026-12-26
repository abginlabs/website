import type { APIRoute } from "astro";
import { places } from "../lib/site/places";

export const GET: APIRoute = () => Response.json(places);
