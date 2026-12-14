cmake_minimum_required(VERSION 3.14 FATAL_ERROR)

project(engine)

include(cmake/CPM.cmake)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(common

)

file(GLOB test_sources CONFIGURE_DEPENDS tests/*.cpp tests/*.hpp tests/*.cc tests/*.h)
add_executable(tests
	${test_sources}
	${common_sources}
	tests/main.cpp
)

add_executable(engine src/main.cpp
	${common}
	src/Enum_map.h
	src/Cube.h
	src/Enums.h
	src/Move.h
)

target_compile_options(engine PRIVATE -Wall -Wextra -pedantic -fmax-errors=1)

CPMAddPackage("gh:doctest/doctest@2.5.3")

target_link_libraries(tests PRIVATE doctest)
