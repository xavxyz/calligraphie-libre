import type { APIRoute, GetStaticPaths } from "astro";
import { field, freeOf, sprite } from "../../../src/writings.ts";
import { CARRIERS } from "../carriers.ts";

/** Une seule image par prototype, avec ses seules écritures. */
export const getStaticPaths = (() => [
  { params: { set: "champ" }, props: { set: field } },
  ...Object.entries(CARRIERS).map(([name, character]) => ({
    params: { set: name },
    props: { set: freeOf(character) },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(sprite(props["set"]), { headers: { "Content-Type": "image/svg+xml" } });
