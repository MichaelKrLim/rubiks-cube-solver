#ifndef Move_hpp_INCLUDED
#define Move_hpp_INCLUDED

#include "Enum_map.h"
#include "Enums.h"

struct Move_mapping
{
	int from, to;
};

using Move_map = Enum_map<Move, std::array<Move_mapping, 8>, all_moves.size()>;

constexpr Move_map move_map = []()
{
	Move_map result;

	Enum_map<Face, std::array<Edge, 4>, all_faces.size()> edge_ids;
	Enum_map<Face, std::array<Corner, 4>, all_faces.size()> corner_ids;

	// all edge/corner_ids must be clockwise/anticlockwise
	edge_ids[Face::R] =
		std::array{Edge::TLR, Edge::ML_FR, Edge::BLR, Edge::ML_BR};
	edge_ids[Face::L] =
		std::array{Edge::TLL, Edge::ML_FL, Edge::BLL, Edge::ML_BL};
	edge_ids[Face::B] =
		std::array{Edge::TLB, Edge::ML_BL, Edge::BLB, Edge::ML_BR};
	edge_ids[Face::U] = std::array{Edge::TLB, Edge::TLL, Edge::TLF, Edge::TLR};
	edge_ids[Face::D] = std::array{Edge::BLB, Edge::BLR, Edge::BLF, Edge::BLR};
	edge_ids[Face::F] =
		std::array{Edge::TLF, Edge::ML_FL, Edge::BLF, Edge::ML_FR};

	// For faces RLBF, corners must be ordered from twist 0
	corner_ids[Face::R] =
		std::array{Corner::U_bottom_right, Corner::U_top_right,
				   Corner::D_top_right, Corner::D_bottom_right};
	corner_ids[Face::L] = std::array{Corner::U_top_left, Corner::U_bottom_left,
									 Corner::D_bottom_left, Corner::D_top_left};
	corner_ids[Face::B] = std::array{Corner::U_top_right, Corner::U_top_left,
									 Corner::D_top_left, Corner::D_top_right};
	corner_ids[Face::U] =
		std::array{Corner::U_top_left, Corner::U_top_right,
				   Corner::U_bottom_right, Corner::U_bottom_left};
	corner_ids[Face::D] =
		std::array{Corner::D_bottom_right, Corner::D_bottom_left,
				   Corner::D_top_left, Corner::D_top_right};
	corner_ids[Face::F] =
		std::array{Corner::U_bottom_left, Corner::U_bottom_right,
				   Corner::D_bottom_right, Corner::D_bottom_left};

	for (Face face : all_faces)
	{
		const auto &edges = edge_ids[face];
		const auto &corners = corner_ids[face];
		for (Move move : moves_for(face))
		{
			auto &moves = result[move];
			int num_edges_on_face = edge_ids[face].size();
			for (int from = 0; from < num_edges_on_face; ++from)
			{
				const auto to = ((from + (is_anticlockwise(move) ? -1 : 1)) +
								 num_edges_on_face) %
								num_edges_on_face;
				moves[from] = Move_mapping{std::to_underlying(edges[from]),
										   std::to_underlying(edges[to])};
			}

			int num_corners_on_face = corner_ids[face].size();
			for (int from = 0; from < num_corners_on_face; ++from)
			{
				const auto to = ((from + (is_anticlockwise(move) ? -1 : 1)) +
								 num_corners_on_face) %
								num_corners_on_face;
				moves[from + 4] =
					Move_mapping{std::to_underlying(corners[from]),
								 std::to_underlying(corners[to])};
			}
		}
	}

	return result;
}();

#endif // Move_hpp_INCLUDED
