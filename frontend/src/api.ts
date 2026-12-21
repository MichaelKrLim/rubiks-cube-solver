const API_BASE = ""; // blank to use vite proxy, for deployment this will come from an env file

type SolveResponse = {
  moves: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    throw new Error(`server returned ${res.status}`);
  }
  return await res.json();
}

export async function solveCube(state: string) {
  return await request<SolveResponse>("/api/solve", {
    method: "POST",
    body: JSON.stringify({ state }),
  });
}
