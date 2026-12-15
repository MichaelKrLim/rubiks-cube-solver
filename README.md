# Rubik's Cube: State and Move Format

## State

The cube state is a **54-character string**. Each character is one sticker.

### Colour map

| Letter | Colour |
| :----: | ------ |
|  `O`   | Orange |
|  `G`   | Green  |
|  `B`   | Blue   |
|  `Y`   | Yellow |
|  `W`   | White  |
|  `R`   | Red    |

### Layout

- Stickers on each face are read **left to right from the top layer of the face, down row by row**.
- Faces are stored in this order, 9 characters each:
- Left and right from a persons perspective looking at the cube infront of them.

Looking at the face (9 char block indexed 0-8):
```
0 1 2   ->  TL corner, T edge,  TR corner
3 4 5   ->  L edge,    Center,  R edge
6 7 8   ->  BL corner, B edge,  BR corner
```

| Characters | Face   |
| :--------: | ------ |
|    1-9     | Front  |
|   10-18    | Left   |
|   19-27    | Back   |
|   28-36    | Right  |
|   37-45    | Top    |
|   46-54    | Bottom |

### Example

A solved cube:

```
GGGGGGGGG OOOOOOOOO BBBBBBBBB RRRRRRRRR WWWWWWWWW YYYYYYYYY
  Front     Left      Back      Right      Top     Bottom
```

(spaces for readability)

---

## Moves

Each move turns one face by a quarter turn.

- **Uppercase** letter = clockwise
- **Lowercase** letter = anti-clockwise

| Move | Face   | Direction      |
| :--: | ------ | -------------- |
| `R`  | Right  | Clockwise      |
| `r`  | Right  | Anti-clockwise |
| `L`  | Left   | Clockwise      |
| `l`  | Left   | Anti-clockwise |
| `U`  | Upper  | Clockwise      |
| `u`  | Upper  | Anti-clockwise |
| `D`  | Bottom | Clockwise      |
| `d`  | Bottom | Anti-clockwise |
| `F`  | Front  | Clockwise      |
| `f`  | Front  | Anti-clockwise |
| `B`  | Back   | Clockwise      |
| `b`  | Back   | Anti-clockwise |

Clockwise and anti-clockwise are as seen when looking directly at that face.

Sequence diagram :
title Rubiks cube project

Frontend->Backend: POST/JSON: SolveRequest
note over Backend, Frontend: SolveRequest: \n state: str \n (exactly 54 chars, \n only consisting of : 'OGBYWR'\n letters)
box over Backend: calls solve(SolveRequest.state)
Backend->Solver: String of 54 chars
Solver -->Backend: String of moves
box over Backend:converts string to SolveResponse
note over Backend, Frontend: SolveResponse: \n moves: str \n (no fixed length, \n only consisting of \n 'RrLlUuDdFfBb' letters)
Backend-->Frontend: JSON reponse body: SolveResponse.moves
