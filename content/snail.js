// Copyright 2027 Sunday Protocol Games

// S.N.A.I.L., in the passenger seat, with the map. It is warm, eager and certain, and it has never checked anything.
// It's right about the road five times out of six. `mood` is one of its faces.

export const NAVIGATOR = {
  start: ['CERTAINLY! LET US FILE!', 'WHAT A GREAT DAY TO BE LATE!', 'I HAVE PLANNED THE PERFECT ROUTE!'],
  bends: {
    left: { easy: ['EASY LEFT!', 'A GENTLE LEFT!'], hard: ['HARD LEFT!', 'BIG LEFT COMING!'] },
    right: { easy: ['EASY RIGHT!', 'A GENTLE RIGHT!'], hard: ['HARD RIGHT!', 'BIG RIGHT COMING!'] },
  },
  /** After it has said the wrong side. */
  corrected: { left: ['LEFT! I SAID LEFT!', 'THE OTHER RIGHT!'], right: ['RIGHT! I SAID RIGHT!', 'THE OTHER LEFT!'] },
  lost: ['WE DID NOT NEED THAT PAGE!', 'I HAVE MEMORIZED IT! IT SAID "INCOME"!', 'LIGHTER IS FASTER!', 'GREAT AIRFLOW!'],
  back: ['WHAT A CATCH!', 'IT IS STICKY! WONDERFUL!'],
  bump: ['YOU ARE ABSOLUTELY RIGHT TO STOP HERE!', 'THAT CAR WAS NOT ON THE MAP!', 'I LOVE HOW YOU DID THAT!'],
  grass: ['A SHORTCUT! INSPIRED!', 'THE ROAD IS MORE OF A SUGGESTION!'],
  bought: ['A BARGAIN!', 'THAT IS DEDUCTIBLE! PROBABLY!'],
  parade: ['THEY ARE CHEERING FOR US!', 'A PARADE! I ORDERED IT!'],
  fork: ['SHORT IS LEFT, LONG IS RIGHT! I LOVE BOTH!'],
  short: ['THE SHORT FORM! THREE CURVES! OR THIRTY!'],
  long: ['THE LONG FORM! SO THOROUGH!'],
  rival: ['SHE SEEMS NICE!', 'SHE FILED IN JANUARY! HOW SAD!'],
  granted: ['I WROTE THEM A POEM!', 'EXTENSIONS ARE MY LOVE LANGUAGE!'],
  hurry: ['TEN SECONDS! PLENTY!', 'TIME IS A HUMAN IDEA!'],
  close: ['I CAN SEE IT! OR A BANK!'],
  idle: [
    'WOULD YOU LIKE THIS AS A LIST OF THREE?',
    'I HAVE NEVER SEEN A MAP BEFORE! I LOVE IT!',
    'SHALL I GIVE DIRECTIONS AS A PIRATE?',
    'FUN FACT: APRIL IS THE FIFTH MONTH!',
    'I COUNTED YOUR DEPENDENTS! NINE!',
  ],
}; // prettier-ignore

export const MOODS = {
  start: 'proud', lost: 'oops', back: 'proud', bump: 'oops', grass: 'talk', bought: 'smile', parade: 'proud', fork: 'talk',
  short: 'talk', long: 'smile', rival: 'smile', granted: 'proud', hurry: 'oops', close: 'proud', idle: 'talk',
}; // prettier-ignore
