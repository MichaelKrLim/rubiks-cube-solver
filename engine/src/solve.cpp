#include "solve.hpp"

#include <algorithm>
#include <array>
#include <cstddef>
#include <cstdio>
#include <functional>
#include <optional>
#include <print>
#include <unordered_set>
#include <vector>

#include "./lib/Constants.hpp"
#include "./lib/Enums.hpp"

namespace {
struct Move_info {
	Move move = Move::size;
	Face face = Face::size;
};

bool search(Cube& cube, std::vector<Move>& moves, int max_depth,
			std::unordered_set<Cube>& seen, int depth = 0,
			const Move_info& last_move = {}) {
	if (const auto it = seen.insert(cube); !it.second) return false;

	if (cube.solved()) return true;

	if (depth > max_depth) return false;

	std::array current_moves(all_moves);

	std::ranges::sort(current_moves, std::greater<>(), [&](Move m) {
		Cube c = cube;
		c.apply(m);
		return c.evaluate();
	});

	for (const auto move : current_moves) {
		const auto current_face = face_of(move);
		if (depth != 0) {
			if (move == reverse_of(last_move.move)) continue;

			if (current_face == opposite_face[last_move.face] &&
				current_face > last_move.face)
				continue;
		}

		moves.push_back(move);
		cube.apply(move);

		const int solved =
			search(cube, moves, max_depth, seen, depth + 1,
				   Move_info{.move = move, .face = current_face});

		if (solved) return true;

		cube.apply(reverse_of(move));
		moves.pop_back();
	}

	return false;
}
}  // namespace

std::optional<std::vector<Move>> solve(Cube cube) {
	// TODO: make `seen` unordered_map from Cube -> depth so we don't overprune.
	std::unordered_set<Cube> seen;

	std::vector<Move> moves;

	moves.reserve(100);

	for (std::size_t current_depth = 0; current_depth < max_depth;
		 ++current_depth) {
		moves.clear();
		seen.clear();

		std::println(stderr, "Reached depth: {}", current_depth);

		bool solved = search(cube, moves, current_depth, seen);

		if (solved) return moves;
	}

	return std::nullopt;
}
