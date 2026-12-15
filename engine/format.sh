#!/usr/bin/env bash

git ls-files '*.cpp' '*.h' | xargs clang-format -i
