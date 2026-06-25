import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide12(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[11], 12, deck.length);
}
