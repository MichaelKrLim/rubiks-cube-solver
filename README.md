# Rubik's Cube: State and Move Format

## State

The cube state is a **54-character string**. Each character is one sticker.

### Colour map

| Letter | Colour |
|:------:|--------|
| `O` | Orange |
| `G` | Green |
| `B` | Blue |
| `Y` | Yellow |
| `W` | White |
| `R` | Red |

### Layout

- Stickers on each face are read **left to right, top to bottom**.
- Faces are stored in this order, 9 characters each:

| Characters | Face |
|:----------:|------|
| 1-9 | Front |
| 10-18 | Left | 
| 19-27 | Right |
| 28-36 | Back | 
| 37-45 | Top | 
| 46-54 | Bottom | 
### Example

A solved cube:
```
OOOOOOOOO GGGGGGGGG RRRRRRRRR BBBBBBBBB WWWWWWWWW YYYYYYYYY
  front     right     back      left      top       bottom
```
(spaces for readability)
---

## Moves

Each move turns one face by a quarter turn.

- **Uppercase** letter = clockwise
- **Lowercase** letter = anti-clockwise

| Move | Face | Direction |
|:----:|------|-----------|
| `R` | Right | Clockwise |
| `r` | Right | Anti-clockwise |
| `L` | Left | Clockwise |
| `l` | Left | Anti-clockwise |
| `U` | Upper | Clockwise |
| `u` | Upper | Anti-clockwise |
| `D` | Bottom | Clockwise |
| `d` | Bottom | Anti-clockwise |
| `F` | Front | Clockwise |
| `f` | Front | Anti-clockwise |
| `B` | Back | Clockwise |
| `b` | Back | Anti-clockwise |

Clockwise and anti-clockwise are as seen when looking directly at that face.
