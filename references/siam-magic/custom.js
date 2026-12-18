// Siam Wizarding Academy — custom hooks loading magic.js
const magic = require("./magic");
exports.sets = Object.assign({}, require("./locations"), magic.sets);

exports.background = () => {};

exports.character = (kit, actor, talking) => {
  const players = require("./players");
  if (Object.hasOwn(players.cast, actor.kind)) return players.draw(kit, actor, talking);
  throw Error("Draw character " + actor.kind + " in custom.js");
};

exports.foreground = (kit) => {
  if (kit.shot.prop === "give") return require("./players").give(kit);
  magic.foreground(kit);
};
exports.grip = magic.grip;
exports.underActor = magic.underActor;
