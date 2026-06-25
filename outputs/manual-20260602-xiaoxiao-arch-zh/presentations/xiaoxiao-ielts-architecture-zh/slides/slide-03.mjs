import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide03(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[2], 3, deck.length);
}
