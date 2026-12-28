// Copyright 2027 Sunday Protocol Games

// The road, in legs. Each leg ends at a checkpoint, and after the second there are two ways to go.
//
// A leg is made of stretches:
//   go      how long it is, in pieces of road; the van does about 60 of them in a second
//   bend    how sharply it turns: negative is left. 2 is gentle, 6 is a problem
//   climb   how much higher the road is at the end of it
//   beside  what stands along it, over and over: [what, side, how far apart]. 1 is the edge of the road
//   once    what stands there one time: [what, side, how far along it]. Between -1 and 1, it's in the way
//   light   the color of the sky from here on: a name in colors.js
//   gate    a checkpoint. 'fork' asks which way, and 'end' is the post office
//
//   seconds is how much time you're given for the leg, and others is who else is on it: [what, how fast, how many],
//   where 1 is as fast as you can go. parade is a list of [what, side, how far along the leg].

const HOMES = [['house', -2.6, 46], ['mailbox', -1.25, 46], ['tree', 1.9, 20]]; // prettier-ignore
const OTHER_HOMES = [['house', 2.6, 46], ['mailbox', 1.25, 46], ['tree', -1.8, 18]]; // prettier-ignore
const LAMPS = [['lamp', -1.2, 24], ['lamp', 1.2, 24]]; // prettier-ignore
const SHOPS = [['shop', -2.4, 36], ['shop', 2.4, 36], ['lamp', 1.2, 26]]; // prettier-ignore

export const LEGS = {
  // The street you live on. Somebody is having a garage sale, and has run out of garage.
  street: {
    seconds: 28,
    others: [['sedan', 0.55, 3], ['wagon', 0.45, 3], ['beetle', 0.5, 2]],
    stretches: [
      { go: 160, light: 'afternoon', beside: HOMES, once: [['sign:SPEED LIMIT 25', 1.45, 60]] },
      { go: 130, bend: 2, beside: OTHER_HOMES },
      { go: 120, climb: 3200, beside: [['bush', -1.4, 12], ['tree', 1.7, 16]], once: [['board:GARAGE SALE!|EVERYTHING MUST STAY', 2.3, 70]] },
      { go: 190, bend: -3, climb: -1800, beside: [['house', 2.6, 40], ['tree', -1.6, 14]], once: [['sale', 1.4, 50], ['rack', 0.75, 62], ['sale', 0.2, 80], ['rack', -0.6, 92], ['sale', -0.1, 112], ['rack', 0.6, 124], ['sale', -1.4, 130]] },
      { go: 150, bend: 4, beside: [['pine', -1.6, 10], ['bush', 1.4, 14]], once: [['sign:SLOW CHILDREN. FAST PARENTS', -1.6, 40]] },
      { go: 110, climb: 2400, beside: [['tree', -1.8, 14], ['tree', 1.8, 14]], once: [['snail', 2.4, 60]] },
      { go: 160, bend: -4.5, climb: -3800, beside: [['pine', 1.6, 9], ['bush', -1.4, 12]] },
      { go: 120, beside: LAMPS, once: [['board:LAST CHANCE|TO ITEMIZE', -2.3, 40]] },
      { go: 60, gate: true, beside: LAMPS },
    ],
  },

  // Main Street. It's also the day of the parade, and nobody remembers what for.
  main: {
    seconds: 31,
    others: [['sedan', 0.5, 2], ['pickup', 0.45, 2], ['mattress', 0.5, 2]],
    parade: [
      ['tubas', -0.55, 330], ['duck', 0.5, 350], ['clowns', -0.6, 385], ['cake', 0, 420], ['tubas', 0.6, 445],
      ['pencil', -0.5, 480], ['clowns', 0.55, 505], ['mayor', 0.05, 545],
    ],
    stretches: [
      { go: 150, bend: 2, beside: SHOPS },
      { go: 150, bend: -3, beside: SHOPS, once: [['board:MEDIAN|YOU ARE ABOUT HALFWAY', 2.4, 90]] },
      { go: 120, climb: 1800, beside: SHOPS, once: [['board:PARADE TODAY|WE FORGET WHY', -2.4, 10], ['townhall', 2.8, 70]] },
      { go: 220, bend: 3, climb: -1800, beside: [['shop', -2.4, 36], ['autumn', 1.7, 18]], once: [['gazebo', 2.4, 100]] },
      { go: 200, bend: -4, beside: [['autumn', 1.7, 13], ['autumn', -1.7, 13]], once: [['diner', -2.6, 80]] },
      { go: 140, climb: 2200, beside: [['autumn', -1.7, 12], ['bush', 1.35, 12]], once: [['board:SHORT FORM: KEEP LEFT|LONG FORM: KEEP RIGHT', 2.7, 50]] },
      { go: 60, beside: LAMPS },
      { go: 50, gate: 'fork', beside: LAMPS },
      // The rest of the road isn't there until you've chosen it, so this is long enough to hide that.
      { go: 180, climb: -2200, beside: [['pine', -1.7, 14], ['pine', 1.7, 14]] },
    ],
  },

  // Short, steep, and full of corners. Nobody has ever finished it without crying.
  short: {
    seconds: 22,
    others: [['beetle', 0.45, 3], ['hatchback', 0.45, 3]],
    stretches: [
      { go: 110, bend: -5, light: 'gold', climb: 3000, beside: [['pine', 1.6, 7], ['pine', -1.6, 9]], once: [['sign:CURVE', 1.5, 4]] },
      { go: 110, bend: 6, climb: 2400, beside: [['pine', -1.6, 7], ['bush', 1.4, 9]], once: [['sign:OTHER CURVE', -1.5, 4]] },
      { go: 110, bend: -6, climb: 2400, beside: [['pine', 1.6, 7], ['bush', -1.4, 9]], once: [['sign:SEE CURVE 2B', 1.5, 4]] },
      { go: 90, climb: 1500, beside: [['pine', -1.6, 9], ['pine', 1.6, 9]], once: [['board:HONEST VIEW|500 FEET', 2.2, 40]] },
      { go: 130, bend: 6, climb: -4200, beside: [['pine', -1.6, 7], ['bush', 1.4, 9]], once: [['barn', 2.6, 60]] },
      { go: 130, bend: -6, climb: -4200, beside: [['pine', 1.6, 7], ['bush', -1.4, 9]], once: [['sign:SORRY', 1.5, 4]] },
      { go: 60, beside: [['pine', -1.6, 10], ['pine', 1.6, 10]] },
      { go: 60, gate: true, beside: LAMPS },
    ],
  },

  // Long, flat, and always being repaired.
  long: {
    seconds: 29,
    others: [['truck', 0.5, 6], ['bus', 0.42, 4], ['pickup', 0.5, 4], ['sedan', 0.6, 4]],
    stretches: [
      { go: 150, bend: 2, light: 'gold', beside: [['autumn', 1.8, 18], ['bush', -1.4, 12]], once: [['board:LONG FORM|THANK YOU FOR YOUR PATIENCE', -2.8, 60]] },
      { go: 200, bend: -2, beside: [['autumn', -1.8, 18]], once: [['station', 2.6, 60], ['sign:ROAD WORK SINCE 1987', 1.6, 130]] },
      { go: 200, beside: [['barrier', 1.15, 9]], once: [['barrier', 0.75, 30], ['barrier', 0.6, 42], ['barrier', 0.45, 54], ['digger', 1.8, 66], ['barrier', 0.45, 78], ['barrier', 0.6, 90], ['board:WORKERS PRESENT|IN SPIRIT', 2.6, 110]] },
      { go: 170, bend: 3, beside: [['autumn', -1.8, 16], ['bush', 1.4, 14]], once: [['motel', 2.8, 80]] },
      { go: 200, beside: [['barrier', -1.15, 9]], once: [['barrier', -0.75, 40], ['barrier', -0.6, 52], ['barrier', -0.45, 64], ['digger', -1.8, 76], ['barrier', -0.45, 88], ['barrier', -0.6, 100], ['board:DID YOU LEAVE|THE STOVE ON?', -2.3, 150]] },
      { go: 190, bend: -3, climb: 2600, beside: [['autumn', 1.8, 14], ['barn', -2.8, 90]] },
      { go: 130, climb: -2600, beside: [['bush', -1.4, 12], ['bush', 1.4, 12]] },
      { go: 60, gate: true, beside: LAMPS },
    ],
  },

  // The hills behind the town. Somebody in a white car is out for a drive.
  night: {
    seconds: 27,
    others: [['wagon', 0.5, 4], ['beetle', 0.5, 3], ['hatchback', 0.55, 3]],
    rival: true,
    stretches: [
      { go: 150, bend: -2, light: 'dusk', beside: [['pine', -1.7, 10], ['pine', 1.7, 10]] },
      { go: 170, bend: 5, climb: 2800, beside: [['pine', -1.6, 7], ['bush', 1.4, 10]], once: [['board:YOU LEFT|THE STOVE ON', -2.3, 20]] },
      { go: 130, climb: -2800, beside: [['lamp', -1.2, 22], ['tree', 1.7, 14]] },
      { go: 190, bend: -6, beside: [['pine', 1.6, 7], ['bush', -1.4, 10]], once: [['sign:SORRY AGAIN', 1.5, 4]] },
      { go: 120, bend: 3, climb: 3000, beside: [['pine', -1.6, 9], ['pine', 1.6, 9]], once: [['snail', 2.5, 80]] },
      { go: 160, bend: -3, climb: -3000, beside: [['tree', -1.7, 14], ['tree', 1.7, 14]] },
      { go: 60, gate: true, beside: LAMPS },
    ],
  },

  // Everybody else has left it until today, too.
  town: {
    seconds: 31,
    others: [['sedan', 0.55, 5], ['hatchback', 0.5, 5], ['wagon', 0.5, 4], ['bus', 0.4, 3], ['truck', 0.45, 3], ['mattress', 0.5, 3], ['beetle', 0.55, 4]],
    stretches: [
      { go: 160, bend: 3, light: 'night', climb: 1600, beside: SHOPS },
      { go: 160, bend: -4, climb: -1600, beside: SHOPS, once: [['board:POST OFFICE|ALSO THE OTHER WAY', 2.6, 60]] },
      { go: 150, bend: 5, beside: [['shop', -2.4, 34], ['lamp', 1.2, 20]], once: [['diner', 2.6, 70]] },
      { go: 150, climb: 2600, beside: [['house', -2.6, 40], ['house', 2.6, 40], ['lamp', 1.2, 26]] },
      { go: 160, bend: -5, climb: -2600, beside: [['shop', 2.4, 34], ['lamp', -1.2, 20]], once: [['motel', -2.8, 80]] },
      { go: 170, bend: 2, beside: SHOPS, once: [['board:NO STAMPS|NO RETURNS', -2.3, 40], ['townhall', -2.8, 120]] },
      { go: 160, beside: SHOPS },
      { go: 70, gate: 'end', beside: LAMPS, once: [['postoffice', 2.7, 52]] },
      { go: 260, beside: [['shop', -2.4, 32], ['tree', 1.8, 16]] },
    ],
  },
}; // prettier-ignore

/** The order. A pair is for the player to choose from: left, right. */
export const ROUTE = ['street', 'main', ['short', 'long'], 'night', 'town'];
