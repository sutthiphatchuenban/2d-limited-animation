// Register original locations by name. Draw the full W x H stage, including floor.
exports.sets = Object.assign({}, require("./locations"));
// Example signature: exports.sets.plaza = ({c, W, H, shot, local, box, sky}) => { ... };
// Register perspective views for high/low/top/pov shots in exports.views.<set>.<angle>.
exports.views = {};
// Register interactive props driven by story.actions in exports.props.<id>.
exports.props = {};
// Add story-specific background layers (behind actors). Use kit.W and kit.H before camera transform.
exports.background = () => {};
// Draw actors only in characters/<id>.js.
// Add story-specific foreground layers (in front of actors).
exports.foreground = () => {};
