import { deck, renderArchSlide } from "./helpers.mjs";

export async function slide17(presentation, ctx) {
  return renderArchSlide(presentation, ctx, deck[16], 17, deck.length);
}
