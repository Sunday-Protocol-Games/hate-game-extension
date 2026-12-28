// Copyright 2027 Sunday Protocol Games

// Colors as a 16-bit console kept them: three bits each for red, green and blue, so every digit goes from 0 to 7,
// and there are 512 colors in the world.
//
// `sky` goes from the top of the picture to the horizon. A pair is for what alternates as the road goes by. The two
// in a pair are close together on purpose: large stripes that flicker strongly can make people ill, and a test
// measures them.

export const LIGHTS = {
  afternoon: {
    sky: ['136', '146', '156', '257', '367', '477', '577', '677'],
    far: '356', near: '244', town: '345', cloud: '777', shade: '667', sun: '776',
    grass: ['241', '231'], road: ['333', '222'], curb: ['666', '555'], line: '776',
  },
  gold: {
    sky: ['225', '325', '435', '545', '654', '763', '774', '775'],
    far: '534', near: '323', town: '423', cloud: '765', shade: '654', sun: '776',
    grass: ['441', '431'], road: ['433', '322'], curb: ['655', '554'], line: '775',
  },
  dusk: {
    sky: ['002', '103', '204', '314', '424', '533', '643', '753'],
    far: '213', near: '102', town: '112', cloud: '424', shade: '313', sun: '762',
    grass: ['122', '112'], road: ['223', '222'], curb: ['445', '334'], line: '665',
  },
  night: {
    sky: ['001', '001', '002', '012', '113', '213', '314', '425'],
    far: '113', near: '001', town: '002', cloud: '213', shade: '112', sun: '776',
    grass: ['021', '011'], road: ['222', '112'], curb: ['444', '333'], line: '664',
  },
}; // prettier-ignore
