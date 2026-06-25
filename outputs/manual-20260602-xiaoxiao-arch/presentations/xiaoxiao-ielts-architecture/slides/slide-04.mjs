import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide04(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[3], 4, deck.length);
}
