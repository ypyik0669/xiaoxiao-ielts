import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide06(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[5], 6, deck.length);
}
