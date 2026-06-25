import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide09(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[8], 9, deck.length);
}
