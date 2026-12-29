import type { APIRoute, GetStaticPaths } from "astro";
import { type Letter, letterFile, letters } from "../../content/letters";

export const getStaticPaths: GetStaticPaths = () =>
  letters.map((letter) => ({ params: { slug: letter.slug }, props: { letter } }));

export const GET: APIRoute<{ letter: Letter }> = ({ props }) =>
  new Response(letterFile(props.letter), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
