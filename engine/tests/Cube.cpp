#include "../src/lib/Cube.hpp"

#include <doctest/doctest.h>

#include <array>
#include <cstddef>
#include <random>
#include <ranges>
#include <span>
#include <vector>

#include "../src/lib/Enums.hpp"

namespace {
void apply_n_times(std::span<Move> moves, Cube& cube, std::size_t n) {
	for (std::size_t i = 0; i < n; ++i)
		for (const auto& move : moves) cube.apply(move);
}
}  // namespace

TEST_CASE("Cube") {
	Cube cube{};

	REQUIRE(cube.solved());

	static std::mt19937 gen(std::random_device{}());

	SUBCASE("Moving and undoing yields no change") {
		std::uniform_int_distribution distribution(0,
												   static_cast<int>(Move::b));
		for (std::size_t tc = 0; tc < 100; ++tc) {
			std::vector<Move> moves;
			for (std::size_t i = 0; i < 10; ++i) {
				moves.push_back(static_cast<Move>(distribution(gen)));
				cube.apply(moves.back());
			}

			for (const auto& move : std::ranges::views::reverse(moves)) {
				cube.apply(reverse_of(move));
			}

			REQUIRE(cube.solved());
		}
	}

	SUBCASE("Repeted a list of moves returns to solved") {
		SUBCASE("R U R\' U\'") {
			std::array moves{Move::R, Move::U, Move::r, Move::u};
			apply_n_times(moves, cube, 6);

			CHECK(cube.solved());
		}

		SUBCASE("D R D\' R\'") {
			std::array moves{Move::D, Move::R, Move::d, Move::r};
			apply_n_times(moves, cube, 6);

			CHECK(cube.solved());
		}

		SUBCASE("F L B U") {
			std::array moves{Move::F, Move::L, Move::B, Move::U};
			apply_n_times(moves, cube, 252);

			CHECK(cube.solved());
		}

		SUBCASE("R U L B\' F D\'") {
			std::array moves{Move::R, Move::U, Move::L,
							 Move::b, Move::F, Move::d};
			apply_n_times(moves, cube, 360);

			CHECK(cube.solved());
		}

		SUBCASE("L F L\' F\'") {
			std::array moves{Move::L, Move::F, Move::l, Move::f};
			apply_n_times(moves, cube, 6);

			CHECK(cube.solved());
		}
	}
}
