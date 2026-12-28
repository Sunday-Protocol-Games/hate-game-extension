# Extension Granted

<p align="center"><img src="art/cover.jpg" width="420" alt="The box: a teal minivan with wood paneling smashes through a garage sale on two wheels. A terrified driver with a mustache grips the wheel, and a brass machine with a happy yellow face gives a thumbs-up in the passenger seat. A teddy bear, a grandfather clock, a toaster and several garden gnomes are in the air. On the lawn, a neighbor in a bathrobe drinks coffee. Everything must go. So must you."></p>

![The title: EXTENSION in flames, stamped GRANTED, over a flying minivan](docs/pictures/title.png)

*A Humans & Tax Evasion Adventure.* It's April 15, 4:47 in the afternoon. The post office closes at 5. You have a minivan, an armchair on the roof, twelve pages of a tax return loose on the dashboard, and a navigator who has never seen a map before and loves it.

![A giant duck in the parade, right in front of the van](docs/pictures/parade.png)

Go around a bend too fast and a page leaves by the window. Drive over it to get it back. Every checkpoint is an extension, and every extension has a reason, and every reason is one that somebody has really thought of.

## To play

`npm run dev`, then <http://localhost:4800/>. It needs Node 22 or newer, and nothing else.

| | |
|---|---|
| Arrow keys, or WASD | Drive |
| R | The radio: two stations to hurry to, one to reflect to, and off |
| P, M | Pause; the sound |
| E | Drive by ear |
| 3 | 3D, for red and blue paper glasses |

"Gas by itself" leaves you only the steering. **Drive by ear** is the whole game without looking: the van works its own pedals, a tone in your left or right ear tells you which way to steer, S.N.A.I.L. calls each bend and is, for once, always right, and the clock is a little kinder.

![The hills at night, with a rival ahead in a white convertible](docs/pictures/night.png)

## The manual

The glove compartment has the owner's handbook in it: [`manual/extension-granted-manual.pdf`](manual/extension-granted-manual.pdf), or [a booklet](manual/extension-granted-manual-booklet.pdf) to print on both sides, fold and staple. It has every rule, a map of the whole way, and some notes from the van's previous owner.

Stuck on the hard left? [`docs/walkthrough.txt`](docs/walkthrough.txt) has every bend, the way through the garage sale, and the cheat codes. It gives away the ending.

## To learn from

It's plain JavaScript: no packages, nothing to compile, and a comment wherever something isn't obvious.

| You'd like to know | Read |
|---|---|
| How a flat road looks as if it goes to the horizon | [docs/how-it-works.md](docs/how-it-works.md), then `src/draw/view.js` |
| How to make a bend, a hill or a joke on a billboard | `content/course.js`. Change a number, reload, and drive it |
| What makes a van feel heavy | The numbers at the top of `src/drive.js` |
| How music is made out of nothing but arithmetic | `content/music/bop.js`, then `src/sound.js` |
| How to be wrong with confidence | `src/navigator.js` and `content/snail.js` |
| How a cheat code listens | `src/cheats.js` |
| How a test can drive a car | `src/guide.js` and `test/drive.test.js` |

`npm test` drives the whole way several dozen times, in about two seconds.

![The clerk at the post office, unmoved](docs/pictures/clerk.png)

## Who made it

By David Singer. A Malebolge Interactive Entertainment release of a Good With Computers production, paid for, in theory, by Infernal Obligations Unlimited. (Those three are invented. Sunday Protocol Games isn't.) AI tools were used in making it: [`art/SOURCES.md`](art/SOURCES.md) says how the pictures were made. It's a joke about taxes, and not advice about them.

For mature audiences, 18 and up.\*
\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.

The code is under the Apache License 2.0. The names, characters, writing, pictures and music are not licensed: see [`LICENSE.md`](LICENSE.md). Copyright 2027 Sunday Protocol Games.
