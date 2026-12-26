cmake_minimum_required(VERSION 3.20 FATAL_ERROR)

project(engine)

include(cmake/CPM.cmake)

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

file(GLOB test_sources CONFIGURE_DEPENDS tests/*.cpp tests/*.hpp tests/*.cc tests/*.h)
add_executable(tests
	${test_sources}
	${common}
)

add_executable(engine src/main.cpp
	${common}
	src/solve.hpp src/solve.cpp
)

target_compile_options(engine PRIVATE -Wall -Wextra -pedantic -Wfatal-errors)
target_compile_options(tests PRIVATE -Wall -Wextra -pedantic -Wfatal-errors)

CPMAddPackage("gh:doctest/doctest@2.5.3")

target_link_libraries(tests PRIVATE doctest)
