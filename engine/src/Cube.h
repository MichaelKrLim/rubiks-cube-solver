#include "Enums.h"

#include <cstdint>
#include <utility>

class Cube
{
	public:

	bool solved() const noexcept
	{
		return edge_data == solved_edges && corner_data == solved_corners;
	}

	private:

	std::uint8_t get_data_of(Edge edge)     { return edge_data   | (0b11111ULL << std::to_underlying(edge)); }
	std::uint8_t get_data_of(Corner corner) { return corner_data | (0b11111ULL << std::to_underlying(corner)); }

	// both edges and corners are ordered in the same way as their enums, wasted bits from the left, ids count up from the right

	// 4 bits for the edge id, and 1 bit for orientation, 5 bits*12 edges=60 bits
	std::uint64_t edge_data = 0ULL;
	// 3 bits for the corner id, and two bits for orientation, 5*8=40 bits
	std::uint64_t corner_data = 0ULL;

	inline constexpr static auto solved_edges = []()
	{
		std::uint64_t solved = 0ULL;
		for(std::size_t i = 0; i<12; ++i)
		{
			std::uint64_t edge = i | (1ULL << 4);
			solved |= edge << (i*5);
		}
		return solved;
	}();

	constexpr static auto solved_corners = []()
	{
		std::uint64_t solved = 0ULL;
		for(std::size_t i = 0; i<8; ++i)
		{
			std::uint64_t corner = i | (0b10 << 3);
			solved |= corner << (i*5);
		}
		return solved;
	}();
};
