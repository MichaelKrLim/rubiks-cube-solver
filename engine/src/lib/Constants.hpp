#ifndef Constants_hpp_INCLUDED
#define Constants_hpp_INCLUDED

#include <limits>

constexpr int solved_score = std::numeric_limits<int>::max();
constexpr int unsolved_score = std::numeric_limits<int>::min();
constexpr int score_safety_margin = 5;
constexpr int max_depth = 8;

#endif // Constants_hpp_INCLUDED