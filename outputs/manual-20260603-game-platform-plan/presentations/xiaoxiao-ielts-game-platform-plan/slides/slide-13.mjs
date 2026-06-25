import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide13(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[12], 13, deck.length);
}
