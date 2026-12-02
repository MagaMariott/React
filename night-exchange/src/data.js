export const destinations = [
  {
    id: "clock",
    name: "Clock tower",
    detail: "Stairs only. The bell is asleep.",
    reply: "The tower answers with one soft tick, then waits.",
  },
  {
    id: "bakery",
    name: "All-night bakery",
    detail: "Oven three is never allowed to go cold.",
    reply: "Someone floured the mouthpiece. They say the crust can wait.",
  },
  {
    id: "ferry",
    name: "Ferry that waits",
    detail: "It leaves when both banks agree.",
    reply: "The ferryman lifts the lamp twice. That means stay.",
  },
  {
    id: "stairs",
    name: "River stairs",
    detail: "Fourteen steps. The fifteenth is rumor.",
    reply: "Water ticks against the stone, counting for you.",
  },
  {
    id: "stars",
    name: "Second-hand stars",
    detail: "A shop that buys light after it has been used.",
    reply: "A drawer opens. Something small and bright rolls toward the phone.",
  },
  {
    id: "quiet",
    name: "Quiet room",
    detail: "Behind the exchange. No bells are allowed in.",
    reply: "The room does not speak. The silence is the answer.",
  },
];

export const callers = [
  {
    id: "pell",
    name: "Mrs. Pell",
    about: "Misplaced the hour between two and three",
    wants: ["clock", "bakery"],
    voice: "She holds the receiver the way other people hold a teacup.",
    lines: {
      clock: ["I had the hour between my palms.", "The tower may have filed it under the wrong chime."],
      bakery: ["If oven three is warm, look in the crust.", "Hours hide where the bread splits."],
      default: ["This is not the room I dialed.", "Leave the line open. I am still missing a small piece of night."],
    },
  },
  {
    id: "tram",
    name: "The sleepless tram",
    about: "Refuses to stop at any painted mark",
    wants: ["ferry", "stairs"],
    voice: "The voice is mostly wheels, with a conductor somewhere inside them.",
    lines: {
      ferry: ["I can meet the boat if the river keeps still.", "Tell the lamp to stay up."],
      stairs: ["Fourteen steps. I can count them if someone stands on the bank."],
      default: ["Wrong street.", "I will keep the doors open until you find my stop."],
    },
  },
  {
    id: "boy",
    name: "The paper-moon boy",
    about: "Delivers moons folded from last week's news",
    wants: ["stars", "bakery"],
    voice: "He whispers, because paper moons tear if you raise your voice.",
    lines: {
      stars: ["I have a moon that has already been read.", "Will the shop take it?"],
      bakery: ["The flour makes the folds stay.", "Ask them to keep one moon until morning."],
      default: ["They asked for a moon and I brought one.", "This desk does not look like a sky."],
    },
  },
  {
    id: "lock",
    name: "Whisper locksmith",
    about: "Opens doors only if you refuse to name them",
    wants: ["quiet", "clock"],
    voice: "Every word is smaller than the one before it.",
    lines: {
      quiet: ["Good. No bells.", "I will leave the key in the silence."],
      clock: ["The tower door sticks at the seventh stair.", "I can ease it if the bell stays asleep."],
      default: ["Too many voices on this pair.", "Call me back from a room that can keep a secret."],
    },
  },
  {
    id: "river",
    name: "The river",
    about: "Calling to ask for its name back",
    wants: ["stairs", "ferry"],
    voice: "It sounds like a sleeve dipped in cold water.",
    lines: {
      stairs: ["I left my name on the fourteenth step.", "Send someone who will not take a fifteenth."],
      ferry: ["The boat knows me. Tell it I am still the same water."],
      default: ["You have plugged me into a dry room.", "I cannot pronounce myself here."],
    },
  },
  {
    id: "violin",
    name: "A violin on a chair",
    about: "Nobody is playing it, but it has a request",
    wants: ["quiet", "stars"],
    voice: "A string answers half a second after every word.",
    lines: {
      quiet: ["Put me where the bells cannot find the note.", "I will hold the tune until morning."],
      stars: ["One string is the color of a used star.", "Ask if they mend that shade."],
      default: ["This line is too bright.", "I am only a chair and a wooden voice."],
    },
  },
  {
    id: "apprentice",
    name: "Baker's apprentice",
    about: "Needs yeast from the other bank before dawn",
    wants: ["bakery", "ferry"],
    voice: "Out of breath, and dusted with something pale.",
    lines: {
      bakery: ["Tell them oven three is lonely.", "I am bringing the yeast if the boat agrees."],
      ferry: ["One sack, no passenger fare.", "The bread cannot start without the other bank."],
      default: ["I dialed the oven and reached a story.", "Please point me back to something that can rise."],
    },
  },
  {
    id: "clockself",
    name: "The clock, calling down",
    about: "It would like a minute returned",
    wants: ["clock", "quiet"],
    voice: "Perfectly even, which is how you know it is worried.",
    lines: {
      clock: ["I am calling myself.", "A minute left through the face and did not come back."],
      quiet: ["Hold the bells.", "If the room stays still, the minute may find the stairs."],
      default: ["This connection ticks wrong.", "I will not spend another minute on it."],
    },
  },
];

export function destinationById(id) {
  return destinations.find((place) => place.id === id);
}

export function callerById(id) {
  return callers.find((caller) => caller.id === id);
}

export function buildExchange(caller, destination) {
  const clear = caller.wants.includes(destination.id);
  const spoken = caller.lines[destination.id] || caller.lines.default;
  return {
    clear,
    lines: [caller.voice, ...spoken, destination.reply],
  };
}
