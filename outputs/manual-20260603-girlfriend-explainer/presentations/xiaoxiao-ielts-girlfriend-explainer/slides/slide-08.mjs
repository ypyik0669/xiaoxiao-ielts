import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide08(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[7], 8, deck.length);
}
