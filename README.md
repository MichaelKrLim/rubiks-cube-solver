# STATE Map
letter to color:
O -> orange
G -> green
B -> blue
Y -> yellow
W -> white
R -> red

54 character string, each letter representing one square of the rubiks cube:
 - from left to right, top to bottom for squares
 - first 9 characters is front face, next three sets of 9 are side faces moving clockwise around the cube, penultimate 9 chars is the top face, and final 9 is the bottom
e.g.
OOOOOOOOO GGGGGGGGG RRRRRRRRR BBBBBBBBB WWWWWWWWW YYYYYYYYY
 front     right     back      left      top       bottom
(spaces added for readability)

# MOVES Map
uppercase = clockwise, lowercase = anti-clockwise
R -> Rotate the right face clockwise.
r -> Rotate the right face anti-clockwise.
L ->Rotate the left face clockwise.
l -> Rotate the left face anti-clockwise.
U -> Rotate the upper face clockwise.
u -> Rotate the upper face anti-clockwise.
D ->Rotate the bottom face clockwise.
d -> Rotate the bottom face anticlockwise.
F -> Rotate the front face clockwise.
f -> Rotate the front face anti-clockwise.
B -> Rotate the back face clockwise.
b -> Rotate the back face anti-clockwise
