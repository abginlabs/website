import type { APIRoute, GetStaticPaths } from "astro";
import { tileStyles } from "../../../lib/docs/tile-styles";

// The page of all components needs every stylesheet of Abgin. One file is quicker to fetch than eighty.
export const getStaticPaths = (() =>
  Object.entries(tileStyles()).map(([name, css]) => ({
    params: { name },
    props: { css },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ css: string }> = ({ props }) =>
  new Response(props.css, { headers: { "Content-Type": "text/css; charset=utf-8" } });
