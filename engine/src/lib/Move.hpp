#ifndef Move_hpp_INCLUDED
#define Move_hpp_INCLUDED

#include <algorithm>
#include <array>

#include "Enum_map.hpp"
#include "Enums.hpp"

using Edge_move_map = Enum_map<Move, std::array<Edge, 4>, all_moves.size()>;
using Corner_move_map = Enum_map<Move, std::array<Corner, 4>, all_moves.size()>;

constexpr Edge_move_map edge_move_map = []() {
	Edge_move_map result;

	Enum_map_from_size<Face, std::array<Edge, 4>> edge_ids;

	// all edge/corner_ids must be clockwise/anticlockwise
	edge_ids[Face::R] =
		std::array{Edge::TLR, Edge::ML_BR, Edge::BLR, Edge::ML_FR};
	edge_ids[Face::L] =
		std::array{Edge::TLL, Edge::ML_FL, Edge::BLL, Edge::ML_BL};
	edge_ids[Face::B] =
		std::array{Edge::TLB, Edge::ML_BL, Edge::BLB, Edge::ML_BR};
	edge_ids[Face::U] = std::array{Edge::TLB, Edge::TLR, Edge::TLF, Edge::TLL};
	edge_ids[Face::D] = std::array{Edge::BLF, Edge::BLR, Edge::BLB, Edge::BLL};
	edge_ids[Face::F] =
		std::array{Edge::TLF, Edge::ML_FR, Edge::BLF, Edge::ML_FL};

	for (Face face : all_faces) {
		const Move clockwise = clockwise_move(face);
		const Move anticlockwise = reverse_of(clockwise);
		const auto& edges = edge_ids[face];

		result[clockwise] = edges;
		std::reverse_copy(edges.begin(), edges.end(),
						  result[anticlockwise].begin());
	}

	return result;
}();

constexpr Corner_move_map corner_move_map = []() {
	Corner_move_map result;
	Enum_map_from_size<Face, std::array<Corner, 4>> corner_ids;
	// For faces RLBF, corners must be ordered from twist 0
	corner_ids[Face::R] =
		std::array{Corner::U_top_right, Corner::D_top_right,
				   Corner::D_bottom_right, Corner::U_bottom_right};
	corner_ids[Face::L] =
		std::array{Corner::U_bottom_left, Corner::D_bottom_left,
				   Corner::D_top_left, Corner::U_top_left};
	corner_ids[Face::B] = std::array{Corner::U_top_left, Corner::D_top_left,
									 Corner::D_top_right, Corner::U_top_right};
	corner_ids[Face::U] =
		std::array{Corner::U_top_left, Corner::U_top_right,
				   Corner::U_bottom_right, Corner::U_bottom_left};
	corner_ids[Face::D] =
		std::array{Corner::D_bottom_left, Corner::D_bottom_right,
				   Corner::D_top_right, Corner::D_top_left};
	corner_ids[Face::F] =
		std::array{Corner::U_bottom_right, Corner::D_bottom_right,
				   Corner::D_bottom_left, Corner::U_bottom_left};

	for (Face face : all_faces) {
		const Move clockwise = clockwise_move(face);
		const Move anticlockwise = reverse_of(clockwise);
		const auto& corners = corner_ids[face];

		result[clockwise] = corners;
		std::reverse_copy(corners.begin(), corners.end(),
						  result[anticlockwise].begin());
		std::rotate(result[anticlockwise].begin(),
					result[anticlockwise].begin() + 1,
					result[anticlockwise].end());
	}

	return result;
}();

#endif	// Move_hpp_INCLUDED
