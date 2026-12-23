import type { APIRoute } from "astro";
import { sprite, writings } from "../writings.ts";

/** Toutes les écritures nettes, régulières comprises : l'accueil n'en charge que les libres. */
export const GET: APIRoute = () =>
  new Response(sprite(writings), { headers: { "Content-Type": "image/svg+xml" } });
