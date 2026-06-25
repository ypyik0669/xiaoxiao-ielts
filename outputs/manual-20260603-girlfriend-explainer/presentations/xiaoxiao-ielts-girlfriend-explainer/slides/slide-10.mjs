import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide10(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[9], 10, deck.length);
}
