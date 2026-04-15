export type Operation = '+' | '-' | '*' | '/';

export interface TileData {
  x: number;
  y: number;
  op: Operation;
  val: number;
  isStart?: boolean;
  isEnd?: boolean;
}

export interface LevelData {
  grid: TileData[][];
  targetScore: number;
  size: number;
}

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateLevel(size: number = 5): LevelData {
  let path: {x: number, y: number}[] = [];
  let found = false;

  // Generate random path using randomized DFS
  while (!found) {
    let visited = Array(size).fill(0).map(() => Array(size).fill(false));
    let currentPath: {x: number, y: number}[] = [];

    function dfs(x: number, y: number) {
      if (found) return;
      currentPath.push({x, y});
      visited[y][x] = true;

      if (x === size - 1 && y === size - 1) {
        // Ensure path is reasonably long to make it interesting
        if (currentPath.length >= size * 1.5) {
          path = [...currentPath];
          found = true;
        }
      } else {
        let dirs = [
          {dx: 1, dy: 0},
          {dx: 0, dy: 1},
          {dx: -1, dy: 0},
          {dx: 0, dy: -1}
        ];
        // Shuffle directions to randomize path
        dirs.sort(() => Math.random() - 0.5);

        for (let {dx, dy} of dirs) {
          let nx = x + dx;
          let ny = y + dy;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size && !visited[ny][nx]) {
            dfs(nx, ny);
          }
        }
      }

      if (!found) {
        currentPath.pop();
        visited[y][x] = false;
      }
    }

    dfs(0, 0);
  }

  // Initialize grid
  let grid: TileData[][] = Array(size).fill(0).map((_, y) =>
    Array(size).fill(0).map((_, x) => ({
      x, y, op: '+', val: 0
    }))
  );

  let currentScore = 0;
  let pathSet = new Set(path.map(p => `${p.x},${p.y}`));

  // Assign operations to path to guarantee a solution
  for (let i = 1; i < path.length; i++) {
    let p = path[i];
    let op: Operation = '+';
    let val = 0;

    let possibleOps: Operation[] = ['+', '-', '*'];
    
    // Add division only if it results in an integer
    if (currentScore !== 0) {
      let divisors = [];
      for (let d = 2; d <= 5; d++) {
        if (currentScore % d === 0) divisors.push(d);
      }
      if (divisors.length > 0 && Math.random() > 0.4) {
        op = '/';
        val = divisors[Math.floor(Math.random() * divisors.length)];
      }
    }

    if (op !== '/') {
      op = possibleOps[Math.floor(Math.random() * possibleOps.length)];
      if (op === '+') val = getRandomInt(1, 9);
      if (op === '-') val = getRandomInt(1, 9);
      if (op === '*') val = getRandomInt(2, 4); // Keep multiplication small
    }

    grid[p.y][p.x] = { x: p.x, y: p.y, op, val };

    // Apply to running score
    if (op === '+') currentScore += val;
    if (op === '-') currentScore -= val;
    if (op === '*') currentScore *= val;
    if (op === '/') currentScore /= val;
  }

  let targetScore = currentScore;

  // Fill the rest of the grid with random operations
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!pathSet.has(`${x},${y}`) && !(x === 0 && y === 0)) {
        let ops: Operation[] = ['+', '-', '*'];
        let op = ops[Math.floor(Math.random() * ops.length)];
        let val = getRandomInt(1, 9);
        if (op === '*') val = getRandomInt(2, 4);
        grid[y][x] = { x, y, op, val };
      }
    }
  }

  grid[0][0].isStart = true;
  grid[size - 1][size - 1].isEnd = true;

  return { grid, targetScore, size };
}

export function calculateNewScore(current: number, tile: TileData): number {
  if (tile.isStart) return 0;
  switch (tile.op) {
    case '+': return current + tile.val;
    case '-': return current - tile.val;
    case '*': return current * tile.val;
    case '/': return Math.floor(current / tile.val);
    default: return current;
  }
}
