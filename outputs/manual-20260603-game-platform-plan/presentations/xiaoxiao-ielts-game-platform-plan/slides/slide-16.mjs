import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide16(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[15], 16, deck.length);
}
