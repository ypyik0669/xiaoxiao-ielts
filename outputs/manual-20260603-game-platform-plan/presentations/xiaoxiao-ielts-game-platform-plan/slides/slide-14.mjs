import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide14(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[13], 14, deck.length);
}
