from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator, ValidationError
app = FastAPI()
from solver_stub import cubesolver

class SolveRequest(BaseModel):
    state: str = Field(min_length=54, max_length=54, pattern="^[OGBYWR]+$")

    @field_validator("state")
    @classmethod
    def check_nine_of_each_char(cls, state):
        invalid = [letter for letter in "OGBYWR" if state.count(letter) != 9]
        if invalid:
            raise ValueError("Each color must appear exactly 9 times.")
        return state

class SolveResponse(BaseModel):
    # allows an empty string (cube already solved)
    moves: str = Field(pattern="^[RrLlUuDdFfBb]*$")

def run_solver(state):
    result = cubesolver(state)
    return SolveResponse(moves=result)
    
@app.get("/")
def home():
    return "Hello world"

@app.post("/solve", response_model=SolveResponse)
def solve(request: SolveRequest):
    try:
        return run_solver(request.state)
    except ValidationError:
        raise HTTPException(500, "Solver returned invalid output")
    except ValueError as e:
        raise HTTPException(400, str(e))
    except RuntimeError as e:
        raise HTTPException(422, str(e))