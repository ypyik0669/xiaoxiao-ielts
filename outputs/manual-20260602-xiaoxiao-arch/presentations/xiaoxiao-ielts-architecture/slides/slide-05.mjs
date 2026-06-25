import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide05(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[4], 5, deck.length);
}
