cmake_minimum_required(VERSION 3.20 FATAL_ERROR)

project(engine)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(common
	src/lib/Enum_map.hpp
	src/lib/Cube.hpp src/lib/Cube.cpp
	src/lib/Enums.hpp
	src/lib/Move.hpp
	src/lib/Constants.hpp
)

include(cmake/CPM.cmake)
CPMAddPackage("gh:pybind/pybind11@3.1.0")
CPMAddPackage("gh:doctest/doctest@2.5.3")

file(GLOB test_sources CONFIGURE_DEPENDS tests/*.cpp tests/*.hpp tests/*.cc tests/*.h)
add_executable(tests
	${test_sources}
	${common}
)

pybind11_add_module(engine_module src/pybind_module.cpp
	${common}
	src/solve.hpp src/solve.cpp
)

target_compile_options(engine_module PRIVATE -Wall -Wextra -pedantic -Wfatal-errors -O3)
target_compile_options(tests PRIVATE -Wall -Wextra -pedantic -Wfatal-errors)

target_link_libraries(tests PRIVATE doctest)
