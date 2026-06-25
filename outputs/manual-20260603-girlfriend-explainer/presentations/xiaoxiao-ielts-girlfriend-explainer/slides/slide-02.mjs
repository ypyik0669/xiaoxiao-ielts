import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide02(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[1], 2, deck.length);
}
