from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator
app = FastAPI()
import cubesolver


class SolveRequest(BaseModel):
    state: str = Field(min_length=54, max_length=54, pattern="^[OGBYWR]+$")

    @field_validator("state")
    @classmethod
    def check_nine_of_each_char(state):
        invalid = [letter for letter in "OGBYWR" if state.count(letter) != 9]
        if invalid:
            raise ValueError("Each color must appear exactly 9 times.")
        else:
            return state

class SolveResponse(BaseModel):
    moves: str = Field(pattern="^[RrLlUuDdFfBb]+$")

def run_solver(state):
    try: 
        result = cubesolver.solve(state)
    except ValueError as e:
        print(e)
    return result

@app.get("/")
def home():
    return "Hello world"

@app.post("/solve", response_model=SolveResponse)
def solve(request: SolveRequest):
    try:
        result = run_solver(request.state)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except RuntimeError as e:
        raise HTTPException(422, str(e))
    return {"moves": result.moves}



    