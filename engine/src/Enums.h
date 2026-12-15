#ifndef Enums_h_INCLUDED
#define Enums_h_INCLUDED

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
	BLL
};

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
	D_top_right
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
	b
};

enum class Face : std::uint16_t
{
	R,
	L,
	U,
	D,
	F,
	B
};

constexpr std::array<Move, 2> moves_for(Face face) noexcept
{
	Move clockwise = static_cast<Move>(std::to_underlying(face) * 2);
	Move anticlockwise = static_cast<Move>(std::to_underlying(clockwise) + 1);
	return std::array{clockwise, anticlockwise};
}

constexpr bool is_anticlockwise(Move move) noexcept
{
	return std::to_underlying(move) % 2 != 0;
}

constexpr auto all_moves = {Move::R, Move::r, Move::L, Move::l,
							Move::U, Move::u, Move::D, Move::d,
							Move::F, Move::f, Move::B, Move::b};
constexpr auto all_faces = {Face::R, Face::L, Face::U,
							Face::D, Face::F, Face::B};

#endif // Enums_h_INCLUDED
