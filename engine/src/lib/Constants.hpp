#ifndef CONSTANTS_HPP_INCLUDED
#define CONSTANTS_HPP_INCLUDED

#include <limits>

constexpr int solved_score = std::numeric_limits<int>::max();
constexpr int unsolved_score = std::numeric_limits<int>::min();
constexpr int score_safety_margin = 5;
constexpr int max_depth = 8;

#endif // CONSTANTS_HPP_INCLUDED