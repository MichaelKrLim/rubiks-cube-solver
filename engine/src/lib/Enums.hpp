#ifndef Enums_hpp_INCLUDED
#define Enums_hpp_INCLUDED

#include <array>
#include <cstdint>
#include <initializer_list>
#include <utility>

// TL -> top layer
// ML -> middle layer
// BL -> bottom layer
enum class Edge : std::uint16_t
{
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

enum class Corner : std::uint8_t
{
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

enum class Move : std::uint16_t
{
	R,
	r,
	L,
	l,
	U,
	u,
	D,
	d,
	F,
	f,
	B,
	b,
	size
};

enum class Face : std::uint16_t
{
	R,
	L,
	U,
	D,
	F,
	B,
	size
};

constexpr Move clockwise_move(Face face) noexcept
{
	return static_cast<Move>(std::to_underlying(face) * 2);
}

constexpr Move reverse_of(Move move) noexcept
{
	const auto move_val = std::to_underlying(move);
	if (move_val % 2 == 0)
		return static_cast<Move>(move_val + 1);
	else
		return static_cast<Move>(move_val - 1);
}

constexpr bool is_anticlockwise(Move move) noexcept
{
	return std::to_underlying(move) % 2 != 0;
}

constexpr std::array all_moves = {Move::R, Move::r, Move::L, Move::l,
								  Move::U, Move::u, Move::D, Move::d,
								  Move::F, Move::f, Move::B, Move::b};
constexpr std::array all_faces = {Face::R, Face::L, Face::U,
								  Face::D, Face::F, Face::B};

#endif // Enums_hpp_INCLUDED
