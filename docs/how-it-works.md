# How it works

*Extension Granted* works the way racing games did around 1990, when a console could move flat pictures about and couldn't turn anything in three dimensions. There's no 3D here at all, not even in the 3D mode.

## The road is a stack of stripes

The screen is 224 rows of dots. Below the horizon, every row shows the road at one distance, and one line of arithmetic says which: `row = horizon + how high your eye is × the lens ÷ the distance`. Twice as far is half as low, and half as wide. Draw each row as grass, curb, road, curb and grass, and it goes to the horizon.

- **A bend** slides each row sideways, a little more for each piece of road between you and it. The road never turns. You only see the far end wander off.
- **A hill** moves each row up or down. Start with the nearest, and never draw on a row that's already taken: that's how a hill hides what's behind it.
- **Trees, cars and ducks** are flat pictures, made smaller the farther off they are, and drawn from the back to the front.

All of it is in `src/draw/view.js`, and takes about a thousandth of a second.

## The road is a list

`content/course.js` has the road in *legs*, and a leg is a list of stretches: how long, how sharp, how much uphill, and what stands beside it. `src/road.js` turns them into pieces. The road is made while you drive it, because the game doesn't know which way you'll go at the fork. The 180 pieces after the fork are the same either way, and you can see 150: you can't catch it building.

## The rules don't know there's a screen

`src/drive.js` has the van, the papers, the other cars and the clock, and never draws or plays anything. It only keeps a list of what happened ("lost a page"), and `src/page.js` picks that up and shows it. So a test can play the whole game with no screen, in a hundredth of a second.

The papers slide by the same rule as a cup of coffee: they go where the van doesn't. The fastest way there and the way to arrive with twelve pages are different ways, and that's the game.

## One helper, two jobs

`src/guide.js` knows where on the road one would like to be. The tests use it to drive. *Driving by ear* uses it to make a tone on the side where you should steer. So when the tests show that a driver who hears nothing but that tone, a quarter of a second late, gets to the post office, that's the same tone a player gets.

## S.N.A.I.L.

`src/navigator.js` looks 52 pieces ahead for the start of a bend, and says so. One time in six it says the wrong side, and notices eight pieces later. The trick to a character who is wrong is to make it right most of the time.

## The colors and the sound

A color has three bits each for red, green and blue: 512 in all, and a small picture has at most fifteen of them. The skies are bands of a few colors, with dots of one scattered into the next.

The music is one wave shaking another, very quickly, which makes a bell, a bass or a guitar depending on how hard and how fast (`src/sound.js`). The tunes are text: sixteen steps to a line, a name for each note. Each checkpoint takes the tune up a step and makes it a little faster. The quiet station refuses to.
