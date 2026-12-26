#!/usr/bin/env bash

find src tests -type f \( -iname '*.hpp' -o -iname '*.cpp' \) -exec clang-format -i {} +

