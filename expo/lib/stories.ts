export type Story = {
  id: string;
  title: string;
  name: string;
  seconds: number;
  portrait: number;
  audio: number;
};

/** The stories Whisly shares with every visitor, carried inside the app so they play without a connection. */
export const stories: readonly Story[] = [
  {
    id: "the-lie-i-still-carry",
    title: "The Lie I Still Carry",
    name: "Meli bsafon",
    seconds: 146,
    portrait: require("../assets/people/a3.jpg"),
    audio: require("../assets/stories/the-lie-i-still-carry.mp3"),
  },
  {
    id: "betrayal",
    title: "Betrayal",
    name: "Joel Humbersson",
    seconds: 80,
    portrait: require("../assets/people/a7.jpg"),
    audio: require("../assets/stories/betrayal.mp3"),
  },
  {
    id: "greed",
    title: "Greed Leads to Fraud in My Wallet",
    name: "Gabriel Lanchos",
    seconds: 82,
    portrait: require("../assets/people/a4.jpg"),
    audio: require("../assets/stories/greed-leads-to-fraud-in-my-wallet.mp3"),
  },
  {
    id: "army",
    title: "A Tragedy in the Army",
    name: "Peter Hampffman",
    seconds: 89,
    portrait: require("../assets/people/a6.jpg"),
    audio: require("../assets/stories/a-tragedy-in-the-army.mp3"),
  },
];
