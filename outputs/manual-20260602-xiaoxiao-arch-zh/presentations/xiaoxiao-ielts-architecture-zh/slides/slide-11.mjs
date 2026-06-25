import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide11(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[10], 11, deck.length);
}
