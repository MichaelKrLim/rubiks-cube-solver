#ifndef Cube_hpp_INCLUDED
#define Cube_hpp_INCLUDED

#include <cstddef>
#include <cstdint>
#include <string>
#include <utility>

#include "Enums.hpp"
#include "Move.hpp"

namespace detail {
constexpr auto single_corner_data_bit_width = 5;
constexpr auto single_edge_data_bit_width = 5;
constexpr std::uint64_t mask = 0b11111ULL;

constexpr std::uint8_t compute_edge_shift(Edge edge) noexcept {
	return std::to_underlying(edge) * single_edge_data_bit_width;
}
constexpr std::uint8_t compute_corner_shift(Corner corner) noexcept {
	return std::to_underlying(corner) * single_corner_data_bit_width;
}
};	// namespace detail

class Cube {
   public:
	Cube() = default;
	Cube(const std::string& cube_str);

	constexpr bool solved() const noexcept {
		return edge_data == solved_edges && corner_data == solved_corners;
	}
	// TODO: potentially switch to triple swap
	constexpr void apply(Move move) noexcept {
		const auto& edges = edge_move_map[move];
		std::uint8_t overwritten = get_data_of(edges.front());
		for (std::size_t i = 0; i < edges.size(); ++i) {
			const auto destination_index = (i + 1) % edges.size();
			const Edge to = edges[destination_index];
			std::uint8_t temp = get_data_of(to);
			set_data(to, overwritten);
			overwritten = temp;
		}

		const bool is_F_or_B = move == Move::F || move == Move::f ||
							   move == Move::B || move == Move::b;
		if (is_F_or_B) {
			std::uint64_t bits_to_toggle = 0ULL;
			for (std::size_t i = 0; i < edges.size(); ++i)
				bits_to_toggle |=
					(0b10000ULL << detail::compute_edge_shift(edges[i]));
			edge_data ^= bits_to_toggle;
		}

		const auto& corners = corner_move_map[move];
		overwritten = get_data_of(corners.front());
		for (std::size_t i = 0; i < corners.size(); ++i) {
			const auto destination_index = (i + 1) % corners.size();
			const Corner to = corners[destination_index];
			std::uint8_t temp = get_data_of(to);
			set_data(to, overwritten);
			overwritten = temp;
		}

		if (is_F_or_B || move == Move::L || move == Move::l ||
			move == Move::R || move == Move::r) {
			for (std::size_t i = 0; i < corners.size(); ++i) {
				const auto change_in_orientation = i % 2 == 0 ? 1 : 2;

				const auto destination_index = (i + 1) % corners.size();
				Corner destination = corners[destination_index];
				std::uint8_t old_data = get_data_of(destination);
				std::uint8_t orientation_id = old_data >> 3;
				std::uint8_t new_orientation_id =
					(orientation_id + change_in_orientation) % 3;
				std::uint8_t new_data =
					(old_data & 0b00111) | new_orientation_id << 3;
				set_data(destination, new_data);
			}
		}
	}
	static constexpr Cube cube_after(const Cube& cube, Move move) noexcept {
		Cube moved(cube);
		moved.apply(move);
		return moved;
	}
	constexpr int evaluate() const noexcept {
		int score = 0;

		auto score_of = [&](auto vertex, int orientation_bit, int data_mask) {
			std::uint8_t data = get_data_of(vertex);

			// Add score if oriented
			bool oriented = ((data >> orientation_bit) == 0);
			score += oriented;

			// Add score if in correct position
			score +=
				((static_cast<decltype(vertex)>(data & data_mask) == vertex) &&
				 oriented);
		};

		for (const auto corner : all_corners) score_of(corner, 3, 0b00111);

		for (const auto edge : all_edges) score_of(edge, 4, 0b01111);

		return score;
	}

   private:
	constexpr std::uint8_t get_data_of(Edge edge) const noexcept {
		const auto shift = detail::compute_edge_shift(edge);
		return (edge_data & (detail::mask << shift)) >> shift;
	}
	constexpr std::uint8_t get_data_of(Corner corner) const noexcept {
		const auto shift = detail::compute_corner_shift(corner);
		return (corner_data & (detail::mask << shift)) >> shift;
	}
	constexpr void set_data(Edge edge, std::uint8_t single_edge_data) noexcept {
		const auto shift = detail::compute_edge_shift(edge);
		edge_data &= ~(detail::mask << shift);
		edge_data |= (std::uint64_t{single_edge_data} << (shift));
	}
	constexpr void set_data(Corner corner,
							std::uint8_t single_corner_data) noexcept {
		const auto shift = detail::compute_corner_shift(corner);
		corner_data &= ~(detail::mask << shift);
		corner_data |= (std::uint64_t{single_corner_data} << shift);
	}

	// both edges and corners are ordered in the same way as their enums, wasted
	// bits from the left, ids count up from the right

	// 4 bits for the edge id, and 1 bit for orientation, 5 bits*12 edges=60
	// bits
	std::uint64_t edge_data = solved_edges;
	// 3 bits for the corner id, and two bits for orientation, 5*8=40 bits
	std::uint64_t corner_data = solved_corners;

	// in both of these IIFEs, an oriented corner/edge has id 0, so we don't
	// explicitly set the bits
	static constexpr auto solved_edges = []() {
		std::uint64_t solved = 0ULL;
		for (Edge edge : all_edges) {
			const std::uint64_t edge_id = std::to_underlying(edge);
			solved |= edge_id << detail::compute_edge_shift(edge);
		}
		return solved;
	}();

	static constexpr auto solved_corners = []() {
		std::uint64_t solved = 0ULL;
		for (Corner corner : all_corners) {
			const std::uint64_t corner_id = std::to_underlying(corner);
			solved |= corner_id << detail::compute_corner_shift(corner);
		}
		return solved;
	}();
};

#endif	// Cube_hpp_INCLUDED
