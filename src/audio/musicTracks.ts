import { assetPath } from "../assetPath";
export const musicTracks = [
  {
    id: "ghost-processional",
    title: "Ghost Processional",
    src: assetPath("/audio/ghost-processional.mp3"),
    source: "https://incompetech.com/music/royalty-free/?isrc=USUAN1100219",
  },
  {
    id: "darkest-child",
    title: "Darkest Child",
    src: assetPath("/audio/darkest-child.mp3"),
    source:
      "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100783",
  },
] as const;
