#ifndef Solve_hpp_INCLUDED
#define Solve_hpp_INCLUDED

#include "./lib/Constants.hpp"
#include "./lib/Cube.hpp"
#include "./lib/Enums.hpp"

#include <algorithm>
#include <array>
#include <optional>
#include <print>
#include <vector>

namespace
{
	int search(Cube &cube, std::vector<Move> &moves, int best_found_score_so_far, int max_depth,
			   int depth = 0)
	{
		moves.clear();

		if (cube.solved())
			return solved_score;

		if (depth > max_depth)
			return unsolved_score;

		std::array current_moves(all_moves);

		std::ranges::sort(current_moves, std::greater<>(),
						  [&](Move m)
						  {
							  Cube c = cube;
							  c.apply(m);
							  return c.evaluate();
						  });

		int highest_seen_score = -1;

		for (const auto move : current_moves)
		{
			moves.push_back(move);
			cube.apply(move);

			if (cube.evaluate() < best_found_score_so_far - score_safety_margin)
				break;

			const int score = search(cube, moves, max_depth, depth + 1);

			highest_seen_score = std::max(highest_seen_score, score);

			if (score == solved_score)
				return score;

			cube.apply(reverse_of(move));
			moves.pop_back();
		}

		return highest_seen_score;
	}
}

inline std::optional<std::vector<Move>> solve(Cube cube)
{
	std::vector<Move> moves;

	moves.reserve(100);

	int best_found_score_so_far = cube.evaluate();

	for (std::size_t current_depth = 0; current_depth < max_depth; ++current_depth)
	{
		std::println(stderr, "Reached depth: {}", current_depth);

		best_found_score_so_far = search(cube, moves, best_found_score_so_far, current_depth);

		if (best_found_score_so_far == solved_score)
		{
			std::println(stderr, "Found the highest score at depth {}",
						 current_depth);
		}
	}

	if(best_found_score_so_far == unsolved_score)
		return std::nullopt;

	return moves;
}

#endif // Solve_hpp_INCLUDED