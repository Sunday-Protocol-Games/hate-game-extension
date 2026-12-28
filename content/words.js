// Copyright 2027 Sunday Protocol Games

// Everything the game says, but for S.N.A.I.L. (snail.js) and the signs beside the road (course.js).

export const BEFORE = [
  'MALEBOLGE INTERACTIVE',
  'ENTERTAINMENT',
  '',
  'PRESENTS',
  '',
  'A GOOD WITH COMPUTERS PRODUCTION',
  'PAID FOR BY I.O.U., IN THEORY',
];

export const TITLE = {
  series: 'A HUMANS & TAX EVASION ADVENTURE',
  when: 'APRIL 15, 4:47 PM. THE POST OFFICE CLOSES AT 5.',
  go: 'PRESS ANY KEY',
  best: (dollars) => `BEST REFUND SO FAR: $${dollars}`,
};

/** Why there is more time. Each is a reason that people have really thought of. */
export const EXTENSIONS = [
  'YOU SAID "TRAFFIC".',
  'YOUR DOG ATE THE FORM. YOU HAVE NO DOG.',
  'YOU THOUGHT APRIL HAD 31 DAYS.',
  'YOU ASKED NICELY.',
];

export const SAID = {
  granted: 'EXTENSION GRANTED!',
  last: 'LAST EXTENSION GRANTED!',
  short: 'THE SHORT FORM',
  long: 'THE LONG FORM',
  lost: 'THERE GOES A PAGE',
  back: 'GOT IT!',
  bought: (thing) => `YOU NOW OWN ${thing}`,
  paused: 'PAUSED',
};

/** What there is at a garage sale, if one drives through it. */
export const THINGS = ['A TELEVISION', 'A LAMP', 'A TEDDY BEAR', 'SIX SWEATERS', 'HALF A BOOK ABOUT TAXES', 'A LAMPSHADE', 'SOMEBODY ELSE\'S COAT']; // prettier-ignore

export const LATE = {
  title: 'WE ARE CLOSED.',
  small: ['THERE IS A FORM FOR THAT.', '', 'PRESS ANY KEY TO TRY NEXT YEAR'],
};

/** The post office. `mood` is a picture of the clerk. */
export const INSIDE = {
  line: [
    '5:00 PM. YOU ARE IN THE LINE.',
    '8:15 PM. YOU ARE STILL IN THE LINE.',
    '11:52 PM. "NEXT."',
  ],
  counted: (kept, all) => ({
    mood: 'count',
    says: `ONE... TWO... THERE ARE ${kept} PAGES HERE. THE FORM HAS ${all}.`,
  }),
  missing: { mood: 'doubt', says: 'WHERE IS THE REST OF IT?' },
  explained: { mood: 'bored', says: 'ON THE ROAD. I SEE. THEY ARE USUALLY ON THE ROAD.' },
  whole: {
    mood: 'moved',
    says: 'IT IS ALL HERE. IN NINE THOUSAND YEARS I HAVE NEVER HAD TO SAY THAT.',
  },
  nothing: { mood: 'bored', says: 'THIS IS AN EMPTY ENVELOPE. IT IS THE NEATEST ONE TODAY.' },
  bought: (things) => ({ mood: 'doubt', says: `AND THIS IS A RECEIPT FOR ${things}.` }),
  beaten: {
    mood: 'moved',
    says: 'YOU GOT HERE BEFORE THE LADY IN WHITE. SHE FORGIVES YOU. SHE SAID SO TWICE.',
  },
  behind: {
    mood: 'bored',
    says: 'THE LADY BEFORE YOU HAD HERS IN A RIBBON. SHE MAILED IT IN JANUARY. SHE JUST LIKES TO WATCH.',
  },
  last: { mood: 'doubt', says: 'ONE MORE THING. THIS IS THE FORM FOR LAST YEAR.' },
  snail: 'WHAT A GREAT CATCH! WE ARE ONLY 365 DAYS LATE!',
};

export const RECEIPT = {
  title: 'RECEIVED',
  pages: 'PAGES',
  seconds: 'SECONDS TO SPARE',
  bought: 'BOUGHT ON THE WAY',
  rival: 'THE LADY IN WHITE',
  refund: 'YOUR REFUND',
  best: 'IT IS YOUR BEST YET',
  cheated: 'WE KNOW WHAT YOU TYPED',
  again: 'PRESS ANY KEY',
};

/** What's said when somebody types one of the words in src/cheats.js. */
export const CHEATS = {
  holiday: 'IT IS NOW A HOLIDAY. THE CLOCK WENT HOME.',
  static: 'STATIC CLING. NOBODY MOVE.',
  duck: 'QUACK.',
  divinity: 'SHE HEARD THAT.',
  audit: 'AN AUDITOR TAKES THE WHEEL.',
};

/** For whoever listens to the game. Short, because the road doesn't wait. */
export const TOLD = {
  before: 'Malebolge Interactive Entertainment presents Extension Granted. Press any key.',
  title: 'April 15, 4:47 in the afternoon. The post office closes at 5, and you have a minivan. Press any key to drive.',
  start: 'You pull out of your driveway. S.N.A.I.L. is in the passenger seat, with a map.',
  granted: (reason, seconds) => `Extension granted, ${seconds} seconds. ${reason}`,
  lost: (kept) => `A page flies out of the window. ${kept} left.`,
  back: (kept) => `You catch a page. ${kept} now.`,
  bump: 'Crunch.',
  bought: (thing) => `You drive through the garage sale. You now own ${thing}.`,
  fork: 'The road divides. Keep left for the short form, and right for the long form.',
  rival: 'A white convertible passes you. The driver has a halo.',
  late: 'The post office is closed. There is a form for that. Press any key to try next year.',
  done: 'You are at the post office, and the line is out the door.',
  radio: (name) => `Radio: ${name}`,
  listening: (isOn) =>
    isOn
      ? 'Driving by ear is on. The van works its own pedals. Steer toward the tone until it stops: left ear, left; right ear, right.'
      : 'Driving by ear is off.',
}; // prettier-ignore
