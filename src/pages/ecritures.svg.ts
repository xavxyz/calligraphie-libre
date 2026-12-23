import type { APIRoute } from "astro";
import { free, sprite } from "../writings.ts";

/** Les écritures de la page, en une seule image que le navigateur ne charge qu'une fois. */
export const GET: APIRoute = () =>
  new Response(sprite(free), { headers: { "Content-Type": "image/svg+xml" } });
