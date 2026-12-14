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

| Characters | Face | Notes |
|:----------:|------|-------|
| 1-9 | Front | |
| 10-18 | Side 1 | First side face, moving clockwise around the cube |
| 19-27 | Side 2 | Second side face |
| 28-36 | Side 3 | Third side face |
| 37-45 | Top | Penultimate 9 characters |
| 46-54 | Bottom | Final 9 characters |

### Example

A solved cube:

```
OOOOOOOOOGGGGGGGGGRRRRRRRRRBBBBBBBBBWWWWWWWWWYYYYYYYYY
```

The same string split into faces (spaces added for readability only):

```
OOOOOOOOO GGGGGGGGG RRRRRRRRR BBBBBBBBB WWWWWWWWW YYYYYYYYY
  front     right     back      left      top       bottom
```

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
