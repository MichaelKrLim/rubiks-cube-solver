#include "solve.hpp"

#include <algorithm>
#include <array>
#include <cstddef>
#include <cstdio>
#include <functional>
#include <optional>
#include <print>
#include <vector>

#include "./lib/Constants.hpp"
#include "./lib/Enums.hpp"

namespace {
struct Move_info {
	Move move = Move::size;
	Face face = Face::size;
};

int search(Cube& cube, std::vector<Move>& moves, int max_depth, int depth = 0,
		   const Move_info& last_move = {}) {
	if (cube.solved()) return solved_score;

	if (depth > max_depth) return cube.evaluate();

	std::array current_moves(all_moves);

	std::ranges::sort(current_moves, std::greater<>(), [&](Move m) {
		Cube c = cube;
		c.apply(m);
		return c.evaluate();
	});

	int highest_seen_score = -1;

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

		const int score = search(cube, moves, max_depth, depth + 1,
								 Move_info{.move = move, .face = current_face});

		if (score == solved_score) return score;

		highest_seen_score = std::max(highest_seen_score, score);

		cube.apply(reverse_of(move));
		moves.pop_back();
	}

	return highest_seen_score;
}
}  // namespace

std::optional<std::vector<Move>> solve(Cube cube) {
	std::vector<Move> moves;

	moves.reserve(100);

	int best_found_score_so_far = cube.evaluate();

	for (std::size_t current_depth = 0; current_depth < max_depth;
		 ++current_depth) {
		moves.clear();

		std::println(stderr, "Reached depth: {}", current_depth);

		best_found_score_so_far = search(cube, moves, current_depth);

		if (best_found_score_so_far == solved_score) {
			std::println(stderr, "Found the highest score at depth {}",
						 current_depth);
			return moves;
		}
	}

	return std::nullopt;
}
