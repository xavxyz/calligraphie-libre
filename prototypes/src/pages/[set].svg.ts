import type { APIRoute, GetStaticPaths } from "astro";
import { CARRIERS, field, freeOf, sprite, writings } from "../../../src/writings.ts";

/** Une seule image par prototype, avec ses seules écritures. */
export const getStaticPaths = (() => [
  { params: { set: "champ" }, props: { set: field } },
  { params: { set: "releve" }, props: { set: writings } },
  ...Object.entries(CARRIERS).map(([name, character]) => ({
    params: { set: name },
    props: { set: freeOf(character) },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(sprite(props["set"]), { headers: { "Content-Type": "image/svg+xml" } });
