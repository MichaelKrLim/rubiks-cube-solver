#!/usr/bin/env bash

git ls-files '*.cpp' '*.hpp' | xargs clang-format -i
