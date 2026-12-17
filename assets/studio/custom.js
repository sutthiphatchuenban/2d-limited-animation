// Register original locations by name. Draw the full W x H stage, including floor.
exports.sets = require("./locations");
// Example signature: exports.sets.station = ({c, W, H, shot, local, box, sky}) => { ... };
// Add story-specific props here. Use kit.W and kit.H (960 by 540 or 540 by 960) before camera transform.
exports.background = ({ shot, oval, glow, u }) => {
  if (shot.prop === "reflection") {
    for (let i = 0; i < 3; i++) {
      let p = (u + i / 3) % 1;
      oval(
        594,
        364,
        9 + 74 * p,
        2 + 9 * p,
        null,
        "#e6f1ff" +
          Math.floor(140 * (1 - p))
            .toString(16)
            .padStart(2, "0"),
        1,
      );
    }
    glow(594, 351, 112, "#ff6644aa");
  }
};
exports.character = (kit, actor, talking) => {
  const players = require('./players')
  if (Object.hasOwn(players.cast,actor.kind)) return players.draw(kit,actor,talking)
  throw Error("Draw character " + actor.kind + " in custom.js");
};
exports.foreground = kit => {
  const {shot,hand,local}=kit
  if (shot.prop === 'give') return require('./players').give(kit)
  if (shot.prop === "knock") {
    let hit = shot.fx
      .filter((e) => e[0] === "knock")
      .reduce((a, e) => a + Math.exp(-((local - e[1]) ** 2) / 0.004), 0);
    hand(494 + 16 * hit, 216, 0.75, -0.46);
  }
};
