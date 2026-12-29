import type { APIRoute, GetStaticPaths } from "astro";
import { type Letter, letters } from "../../../content/letters";
import { letterPrompt } from "../../../content/prompts";

export const getStaticPaths: GetStaticPaths = () =>
  letters.map((letter) => ({ params: { slug: letter.slug }, props: { letter } }));

export const GET: APIRoute<{ letter: Letter }> = ({ props }) =>
  new Response(`${letterPrompt(props.letter)}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
