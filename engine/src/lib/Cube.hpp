#ifndef Cube_hpp_INCLUDED
#define Cube_hpp_INCLUDED

#include "Enums.hpp"
#include "Move.hpp"

#include <cstdint>
#include <string>
#include <string_view>
#include <unordered_map>
#include <utility>

class Cube
{
	private:

	constexpr static std::uint8_t compute_edge_shift(Edge edge) noexcept
	{
		return std::to_underlying(edge) * single_edge_data_bit_width;
	}
	constexpr static std::uint8_t compute_corner_shift(Corner corner) noexcept
	{
		return std::to_underlying(corner) * single_corner_data_bit_width;
	}

	public:

	Cube() = default;

	Cube(std::string cube_str) : edge_data(0ULL), corner_data(0ULL)
	{
		constexpr std::array ordered_faces = {Face::F, Face::L, Face::B, Face::R, Face::U, Face::D};
		constexpr std::array<std::array<Corner, 4>, 6> ordered_corners = {{

			{Corner::U_bottom_left, Corner::U_bottom_right, Corner::D_bottom_left,
			 Corner::D_bottom_right}, // F
			{Corner::U_top_left, Corner::U_bottom_left, Corner::D_top_left,
			 Corner::D_bottom_left},															// L
			{Corner::U_top_right, Corner::U_top_left, Corner::U_top_right, Corner::D_top_left}, // B
			{Corner::U_bottom_right, Corner::U_top_right, Corner::D_bottom_right,
			 Corner::D_top_right}, // R
		}};

		static Enum_map_from_size<Corner, std::array<std::size_t, 3>> corner_positions;
		corner_positions[Corner::U_top_left] = {36, 20, 9};
		corner_positions[Corner::U_top_right] = {38, 29, 18};
		corner_positions[Corner::U_bottom_left] = {42, 11, 0};
		corner_positions[Corner::U_bottom_right] = {44, 2, 27};
		corner_positions[Corner::D_top_left] = {51, 15, 26};
		corner_positions[Corner::D_top_right] = {53, 24, 35};
		corner_positions[Corner::D_bottom_left] = {45, 6, 17};
		corner_positions[Corner::D_bottom_right] = {47, 33, 8};

		const auto identify_corner = [&cube_str](const std::array<std::size_t, 3> &to_identify)
		{
			constexpr static std::string_view solved =
				"GGGGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWWYYYYYYYYY";
			Corner result;

			const auto colours_for = [](std::array<std::size_t, 3> indices, std::string_view str)
			{
				for (auto &i : indices)
					i = str[i]; // char as int but because only used in == it works :)
				return indices;
			};
			auto target = colours_for(to_identify, cube_str);
			std::ranges::sort(target);

			for (const auto &corner : all_corners)
			{
				auto colours = colours_for(corner_positions[corner], solved);
				std::ranges::sort(colours);
				if (target == colours)
				{
					result = corner;
					break;
				}
			}
			return result;
		};

		for (const auto corner : all_corners)
		{
			std::uint64_t orientation_id = std::distance(
				corner_positions[corner].begin(),
				std::ranges::find_if(corner_positions[corner], [&](std::size_t i)
									 { return cube_str[i] == 'W' || cube_str[i] == 'Y'; }));

			orientation_id <<= 3 + compute_corner_shift(corner);

			corner_data |= orientation_id;
		}

		for (const auto corner : all_corners)
		{
			Corner actual_corner = identify_corner(corner_positions[corner]);

			uint64_t data = std::to_underlying(actual_corner) << compute_corner_shift(corner);

			corner_data |= data;
		}

		// Edge position to cube str index map (first item in array is higher priority!)
		constexpr auto edge_positions = []()
		{
			Enum_map_from_size<Edge, std::array<std::size_t, 2>> edge_positions;
			edge_positions[Edge::TLB] = {37, 19};
			edge_positions[Edge::TLR] = {41, 28};
			edge_positions[Edge::TLF] = {43, 1};
			edge_positions[Edge::TLL] = {3, 10};
			edge_positions[Edge::ML_BL] = {21, 12};
			edge_positions[Edge::ML_BR] = {23, 32};
			edge_positions[Edge::ML_FR] = {5, 30};
			edge_positions[Edge::ML_FL] = {3, 14};
			edge_positions[Edge::BLB] = {46, 15};
			edge_positions[Edge::BLR] = {50, 34};
			edge_positions[Edge::BLF] = {52, 7};
			edge_positions[Edge::BLL] = {48, 16};

			return edge_positions;
		}();

		const auto identify_edge = [&](const std::array<std::size_t, 2> &to_identify)
		{
			constexpr static std::string_view solved =
				"GGGGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWWYYYYYYYYY";
			Edge result;

			const auto colours_for = [](std::array<std::size_t, 2> indices, std::string_view str)
			{
				for (auto &i : indices)
					i = str[i]; // char as int but because only used in == it works :)
				return indices;
			};
			auto target = colours_for(to_identify, cube_str);
			std::ranges::sort(target);

			for (const auto &edge : all_edges)
			{
				auto colours = colours_for(edge_positions[edge], solved);
				std::ranges::sort(colours);
				if (target == colours)
				{
					result = edge;
					break;
				}
			}
			return result;
		};

		std::unordered_map<char, int> priority_of = {{'W', 2}, {'Y', 2}, {'G', 1},
													 {'B', 1}, {'R', 0}, {'O', 0}};

		// Find edge orientations & positions
		for (const auto edge : all_edges)
		{
			const auto edge_pos = edge_positions[edge];
			/*uint64_t orientation_id =
				(priority_of[cube_str[((edge_pos[0] - (edge_pos[0] % 9)) + 4]] <
				 priority_of[cube_str[((edge_pos[1] - (edge_pos[1] % 9)) + 4)]]) !=
				(priority_of[cube_str[edge_pos[0]]] < priority_of[cube_str[edge_pos[1]]]);*/

			uint64_t current_edge_data =
				!(priority_of[cube_str[edge_pos[0]]] > priority_of[cube_str[edge_pos[1]]]);

			current_edge_data <<= 4;

			const auto actual_edge = identify_edge(edge_pos);

			current_edge_data |= std::to_underlying(actual_edge);

			edge_data |= (current_edge_data << compute_edge_shift(edge));
		}
	}

	constexpr bool solved() const noexcept
	{
		return edge_data == solved_edges && corner_data == solved_corners;
	}

	// TODO: potentially switch to triple swap
	constexpr void apply(Move move) noexcept
	{
		const auto &edges = edge_move_map[move];
		std::uint8_t overwritten = get_data_of(edges.front());
		for (std::size_t i = 0; i < edges.size(); ++i)
		{
			const auto destination_index = (i + 1) % edges.size();
			const Edge to = edges[destination_index];
			std::uint8_t temp = get_data_of(to);
			set_data(to, overwritten);
			overwritten = temp;
		}

		const bool is_F_or_B =
			move == Move::F || move == Move::f || move == Move::B || move == Move::b;
		if (is_F_or_B)
		{
			std::uint64_t bits_to_toggle = 0ULL;
			for (std::size_t i = 0; i < edges.size(); ++i)
				bits_to_toggle |= (0b10000ULL << compute_edge_shift(edges[i]));
			edge_data ^= bits_to_toggle;
		}

		const auto &corners = corner_move_map[move];
		overwritten = get_data_of(corners.front());
		for (std::size_t i = 0; i < corners.size(); ++i)
		{
			const auto destination_index = (i + 1) % corners.size();
			const Corner to = corners[destination_index];
			std::uint8_t temp = get_data_of(to);
			set_data(to, overwritten);
			overwritten = temp;
		}

		if (is_F_or_B || move == Move::L || move == Move::l || move == Move::R || move == Move::r)
		{
			for (std::size_t i = 0; i < corners.size(); ++i)
			{
				const auto change_in_orientation = i % 2 == 0 ? 1 : 2;

				const auto destination_index = (i + 1) % corners.size();
				Corner destination = corners[destination_index];
				std::uint8_t old_data = get_data_of(destination);
				std::uint8_t orientation_id = old_data >> 3;
				std::uint8_t new_orientation_id = (orientation_id + change_in_orientation) % 3;
				std::uint8_t new_data = (old_data & 0b00111) | new_orientation_id << 3;
				set_data(destination, new_data);
			}
		}
	}

	constexpr static Cube cube_after(const Cube &cube, Move move) noexcept
	{
		Cube moved(cube);
		moved.apply(move);
		return moved;
	}

	constexpr int evaluate() noexcept
	{
		int score = 0;

		auto score_of = [&](auto vertex, int orientation_bit, int data_mask)
		{
			std::uint8_t data = get_data_of(vertex);

			// Add score if oriented
			bool oriented = ((data >> orientation_bit) == 0);
			score += oriented;

			// Add score if in correct position
			score += ((static_cast<decltype(vertex)>(data & data_mask) == vertex) && oriented);
		};

		for (const auto corner : all_corners)
			score_of(corner, 3, 0b00111);

		for (const auto edge : all_edges)
			score_of(edge, 4, 0b01111);

		return score;
	}

	private:

	constexpr static auto single_corner_data_bit_width = 5;
	constexpr static auto single_edge_data_bit_width = 5;
	constexpr static std::uint64_t mask = 0b11111ULL;

	constexpr std::uint8_t get_data_of(Edge edge) noexcept
	{
		const auto shift = compute_edge_shift(edge);
		return (edge_data & (mask << shift)) >> shift;
	}
	constexpr std::uint8_t get_data_of(Corner corner) noexcept
	{
		const auto shift = compute_corner_shift(corner);
		return (corner_data & (mask << shift)) >> shift;
	}

	constexpr void set_data(Edge edge, std::uint8_t single_edge_data) noexcept
	{
		const auto shift = compute_edge_shift(edge);
		edge_data &= ~(mask << shift);
		edge_data |= (std::uint64_t{single_edge_data} << (shift));
	}

	constexpr void set_data(Corner corner, std::uint8_t single_corner_data) noexcept
	{
		const auto shift = compute_corner_shift(corner);
		corner_data &= ~(mask << shift);
		corner_data |= (std::uint64_t{single_corner_data} << shift);
	}

	// both edges and corners are ordered in the same way as their enums, wasted
	// bits from the left, ids count up from the right

	// 4 bits for the edge id, and 1 bit for orientation, 5 bits*12 edges=60
	// bits
	std::uint64_t edge_data = solved_edges;
	// 3 bits for the corner id, and two bits for orientation, 5*8=40 bits
	std::uint64_t corner_data = solved_corners;

	inline constexpr static auto solved_edges = []()
	{
		std::uint64_t solved = 0ULL;
		for (std::size_t i = 0; i < 12; ++i)
		{
			std::uint64_t edge = i | (1ULL << 4);
			solved |= edge << (i * 5);
		}
		return solved;
	}();

	constexpr static auto solved_corners = []()
	{
		std::uint64_t solved = 0ULL;
		for (std::size_t i = 0; i < 8; ++i)
		{
			std::uint64_t corner = i | (0b00 << 3); // orientation id of 0 is an oriented corner
			solved |= corner << (i * 5);
		}
		return solved;
	}();
};

#endif // Cube_hpp_INCLUDED
