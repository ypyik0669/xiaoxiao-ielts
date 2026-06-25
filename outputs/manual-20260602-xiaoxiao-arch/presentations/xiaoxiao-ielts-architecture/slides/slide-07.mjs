import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide07(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[6], 7, deck.length);
}
