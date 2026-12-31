#include "Cube.hpp"

#include <algorithm>
#include <array>
#include <cstddef>
#include <cstdint>
#include <iterator>
#include <string>
#include <string_view>
#include <unordered_map>
#include <utility>

#include "Enum_map.hpp"
#include "Enums.hpp"

Cube::Cube(const std::string& cube_str) : edge_data(0ULL), corner_data(0ULL) {
	constexpr static Enum_map_from_size<Corner, std::array<std::size_t, 3>>
		corner_positions = []() {
			Enum_map_from_size<Corner, std::array<std::size_t, 3>>
				corner_positions;
			corner_positions[Corner::U_top_left] = {36, 20, 9};
			corner_positions[Corner::U_top_right] = {38, 29, 18};
			corner_positions[Corner::U_bottom_left] = {42, 11, 0};
			corner_positions[Corner::U_bottom_right] = {44, 2, 27};
			corner_positions[Corner::D_top_left] = {51, 15, 26};
			corner_positions[Corner::D_top_right] = {53, 24, 35};
			corner_positions[Corner::D_bottom_left] = {45, 6, 17};
			corner_positions[Corner::D_bottom_right] = {47, 33, 8};
			return corner_positions;
		}();

	const auto identify_corner =
		[&cube_str](const std::array<std::size_t, 3>& to_identify) {
			constexpr static std::string_view solved =
				"GGGGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWWYYYYYYYYY";
			Corner result = Corner::size;

			const auto colours_for = [](std::array<std::size_t, 3> indices,
										std::string_view str) {
				for (auto& i : indices)
					i = str[i];	 // char as int but because only used in == it
								 // works :)
				return indices;
			};
			auto target = colours_for(to_identify, cube_str);
			std::ranges::sort(target);

			for (const auto& corner : all_corners) {
				auto colours = colours_for(corner_positions[corner], solved);
				std::ranges::sort(colours);
				if (target == colours) {
					result = corner;
					break;
				}
			}
			return result;
		};

	for (const auto corner : all_corners) {
		std::uint64_t orientation_id = std::distance(
			corner_positions[corner].begin(),
			std::ranges::find_if(corner_positions[corner], [&](std::size_t i) {
				return cube_str[i] == 'W' || cube_str[i] == 'Y';
			}));

		orientation_id <<= 3 + detail::compute_corner_shift(corner);

		corner_data |= orientation_id;
	}

	for (const auto corner : all_corners) {
		Corner actual_corner = identify_corner(corner_positions[corner]);

		std::uint64_t data = std::to_underlying(actual_corner)
							 << detail::compute_corner_shift(corner);

		corner_data |= data;
	}

	// Edge position to cube str index map (first item in array is higher
	// priority!)
	constexpr auto edge_positions = []() {
		Enum_map_from_size<Edge, std::array<std::size_t, 2>> edge_positions;
		edge_positions[Edge::TLB] = {37, 19};
		edge_positions[Edge::TLR] = {41, 28};
		edge_positions[Edge::TLF] = {43, 1};
		edge_positions[Edge::TLL] = {39, 10};
		edge_positions[Edge::ML_BL] = {23, 12};
		edge_positions[Edge::ML_BR] = {21, 32};
		edge_positions[Edge::ML_FR] = {5, 30};
		edge_positions[Edge::ML_FL] = {3, 14};
		edge_positions[Edge::BLB] = {52, 25};
		edge_positions[Edge::BLR] = {50, 34};
		edge_positions[Edge::BLF] = {46, 7};
		edge_positions[Edge::BLL] = {48, 16};

		return edge_positions;
	}();

	const auto identify_edge =
		[&](const std::array<std::size_t, 2>& to_identify) {
			constexpr static std::string_view solved =
				"GGGGGGGGGOOOOOOOOOBBBBBBBBBRRRRRRRRRWWWWWWWWWYYYYYYYYY";
			Edge result = Edge::size;

			const auto colours_for = [](std::array<std::size_t, 2> indices,
										std::string_view str) {
				for (auto& i : indices)
					i = str[i];	 // char as int but because only used in == it
								 // works :)
				return indices;
			};
			auto target = colours_for(to_identify, cube_str);
			std::ranges::sort(target);

			for (const auto& edge : all_edges) {
				auto colours = colours_for(edge_positions[edge], solved);
				std::ranges::sort(colours);
				if (target == colours) {
					result = edge;
					break;
				}
			}
			return result;
		};

	std::unordered_map<char, int> priority_of = {{'W', 2}, {'Y', 2}, {'G', 1},
												 {'B', 1}, {'R', 0}, {'O', 0}};

	// Find edge orientations & positions
	for (const auto edge : all_edges) {
		const auto edge_pos = edge_positions[edge];
		/*uint64_t orientation_id =
				(priority_of[cube_str[((edge_pos[0] - (edge_pos[0] % 9)) + 4]] <
				 priority_of[cube_str[((edge_pos[1] - (edge_pos[1] % 9)) + 4)]])
		   != (priority_of[cube_str[edge_pos[0]]] <
		   priority_of[cube_str[edge_pos[1]]]);*/

		std::uint64_t current_edge_data = !(priority_of[cube_str[edge_pos[0]]] >
											priority_of[cube_str[edge_pos[1]]]);

		current_edge_data <<= 4;

		const auto actual_edge = identify_edge(edge_pos);

		current_edge_data |= std::to_underlying(actual_edge);

		edge_data |= (current_edge_data << detail::compute_edge_shift(edge));
	}
}
