import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide15(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[14], 15, deck.length);
}
