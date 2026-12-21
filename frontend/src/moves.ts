import type { ActiveMove } from "./types";

export const movesMap: Map<string, ActiveMove> = new Map();

movesMap.set("R", { axis: 0, layer: 1, direction: -1 });
movesMap.set("r", { axis: 0, layer: 1, direction: 1 });

movesMap.set("L", { axis: 0, layer: -1, direction: 1 });
movesMap.set("l", { axis: 0, layer: -1, direction: -1 });

movesMap.set("U", { axis: 1, layer: 1, direction: -1 });
movesMap.set("u", { axis: 1, layer: 1, direction: 1 });

movesMap.set("D", { axis: 1, layer: -1, direction: 1 });
movesMap.set("d", { axis: 1, layer: -1, direction: -1 });

movesMap.set("F", { axis: 2, layer: 1, direction: -1 });
movesMap.set("f", { axis: 2, layer: 1, direction: 1 });

movesMap.set("B", { axis: 2, layer: -1, direction: 1 });
movesMap.set("b", { axis: 2, layer: -1, direction: -1 });
