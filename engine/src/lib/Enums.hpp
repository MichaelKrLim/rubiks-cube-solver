#ifndef Enums_hpp_INCLUDED
#define Enums_hpp_INCLUDED

#include <array>
#include <cstdint>
#include <utility>

#include "Enum_map.hpp"

// TL -> top layer
// ML -> middle layer
// BL -> bottom layer
enum class Edge : std::uint64_t {
	TLB,
	TLR,
	TLF,
	TLL,
	ML_BL,
	ML_BR,
	ML_FR,
	ML_FL,
	BLB,
	BLR,
	BLF,
	BLL,
	size
};

constexpr std::array all_edges = {
	Edge::TLB,	 Edge::TLR,	  Edge::TLF, Edge::TLL, Edge::ML_BL, Edge::ML_BR,
	Edge::ML_FR, Edge::ML_FL, Edge::BLB, Edge::BLR, Edge::BLF,	 Edge::BLL};

enum class Corner : std::uint64_t {
	// As if looking down on the top face
	U_bottom_left,
	U_bottom_right,
	U_top_left,
	U_top_right,
	// As if looking down through the top face, on the bottom face
	D_bottom_left,
	D_bottom_right,
	D_top_left,
	D_top_right,
	size
};

constexpr std::array all_corners = {
	Corner::U_bottom_left, Corner::U_bottom_right, Corner::U_top_left,
	Corner::U_top_right,   Corner::D_bottom_left,  Corner::D_bottom_right,
	Corner::D_top_left,	   Corner::D_top_right,
};

enum class Move : std::uint64_t { R, r, L, l, U, u, D, d, F, f, B, b, size };

constexpr Move reverse_of(Move move) noexcept {
	const auto move_val = std::to_underlying(move);
	if (move_val % 2 == 0)
		return static_cast<Move>(move_val + 1);
	else
		return static_cast<Move>(move_val - 1);
}

constexpr bool is_anticlockwise(Move move) noexcept {
	return std::to_underlying(move) % 2 != 0;
}

constexpr std::array all_moves = {Move::R, Move::r, Move::L, Move::l,
								  Move::U, Move::u, Move::D, Move::d,
								  Move::F, Move::f, Move::B, Move::b};

enum class Face : std::uint64_t { R, L, U, D, F, B, size };

constexpr Move clockwise_move(Face face) noexcept {
	return static_cast<Move>(std::to_underlying(face) * 2);
}

constexpr Face face_of(Move move) noexcept {
	// truncates the std::uint64
	return static_cast<Face>(std::to_underlying(move) / 2);
}

constexpr std::array all_faces = {Face::R, Face::L, Face::U,
								  Face::D, Face::F, Face::B};

constexpr auto opposite_face = []() {
	Enum_map_from_size<Face, Face> opposite_face;
	opposite_face[Face::R] = Face::L;
	opposite_face[Face::L] = Face::R;
	opposite_face[Face::B] = Face::F;
	opposite_face[Face::F] = Face::B;
	opposite_face[Face::U] = Face::D;
	opposite_face[Face::D] = Face::U;
	return opposite_face;
}();

#endif	// Enums_hpp_INCLUDED
