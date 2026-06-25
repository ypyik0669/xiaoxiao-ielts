import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide18(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[17], 18, deck.length);
}
