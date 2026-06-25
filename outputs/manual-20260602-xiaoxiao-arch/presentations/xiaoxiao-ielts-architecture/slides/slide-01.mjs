import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide01(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[0], 1, deck.length);
}
