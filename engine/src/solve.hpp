#ifndef Solve_hpp_INCLUDED
#define Solve_hpp_INCLUDED

#include <optional>
#include <vector>

#include "./lib/Cube.hpp"
#include "./lib/Enums.hpp"

std::optional<std::vector<Move>> solve(Cube cube);

#endif	// Solve_hpp_INCLUDED