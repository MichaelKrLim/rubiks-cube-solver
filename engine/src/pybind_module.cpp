#include <pybind11/pybind11.h>
#include <pybind11/stl.h>

#include "solve.hpp"

PYBIND11_MODULE(engine_module, m, pybind11::mod_gil_not_used()) {
	m.doc() = "Finds rubik's cube solutions";

	// required for solve() returns std::optional<std::vector<Move>>
	pybind11::enum_<Move>(m, "Move")
		.value("R", Move::R)
		.value("r", Move::r)
		.value("L", Move::L)
		.value("l", Move::l)
		.value("U", Move::U)
		.value("u", Move::u)
		.value("D", Move::D)
		.value("d", Move::d)
		.value("F", Move::F)
		.value("f", Move::f)
		.value("B", Move::B)
		.value("b", Move::b)
		.value("SIZE", Move::size);

	m.def(
		"solve", [](const std::string& state) { return solve(state); },
		"returns a nullable list of moves");
}
