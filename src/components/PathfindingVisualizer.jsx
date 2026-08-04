import { useState, useEffect, useCallback } from 'react';
import { getInitialGrid, dijkstra, aStar, bfs, dfs, getNodesInShortestPathOrder } from '../algorithms/pathfinding';

const ROWS = 25;
const COLS = 50;
const START_NODE_ROW = 12;
const START_NODE_COL = 10;
const FINISH_NODE_ROW = 12;
const FINISH_NODE_COL = 40;

export default function PathfindingVisualizer() {
  const [grid, setGrid] = useState([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [algo, setAlgo] = useState('dijkstra');
  const [running, setRunning] = useState(false);
  
  useEffect(() => {
    const g = getInitialGrid(ROWS, COLS);
    g[START_NODE_ROW][START_NODE_COL].isStart = true;
    g[FINISH_NODE_ROW][FINISH_NODE_COL].isEnd = true;
    setGrid(g);
  }, []);
  
  const handleMouseDown = (row, col) => {
    if (running) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };
  
  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || running) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
  };
  
  const handleMouseUp = () => setMouseIsPressed(false);
  
  const visualize = () => {
    if (running) return;
    setRunning(true);
    const startNode = grid[START_NODE_ROW][START_NODE_COL];
    const finishNode = grid[FINISH_NODE_ROW][FINISH_NODE_COL];
    
    let visitedNodesInOrder;
    switch(algo) {
      case 'astar': visitedNodesInOrder = aStar(grid, startNode, finishNode); break;
      case 'bfs': visitedNodesInOrder = bfs(grid, startNode, finishNode); break;
      case 'dfs': visitedNodesInOrder = dfs(grid, startNode, finishNode); break;
      default: visitedNodesInOrder = dijkstra(grid, startNode, finishNode);
    }
    
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    animate(visitedNodesInOrder, nodesInShortestPathOrder);
  };
  
  const animate = (visitedNodesInOrder, nodesInShortestPathOrder) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => animateShortestPath(nodesInShortestPathOrder), 10 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        document.getElementById(`node-${node.row}-${node.col}`).className = 'node node-visited';
      }, 10 * i);
    }
  };
  
  const animateShortestPath = (nodesInShortestPathOrder) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        document.getElementById(`node-${node.row}-${node.col}`).className = 'node node-shortest-path';
      }, 50 * i);
    }
    setTimeout(() => setRunning(false), 50 * nodesInShortestPathOrder.length);
  };
  
  const clearGrid = () => {
    const g = getInitialGrid(ROWS, COLS);
    g[START_NODE_ROW][START_NODE_COL].isStart = true;
    g[FINISH_NODE_ROW][FINISH_NODE_COL].isEnd = true;
    setGrid(g);
    setRunning(false);
  };
  
  return (
    <div className="visualizer">
      <div className="controls">
        <select value={algo} onChange={e => setAlgo(e.target.value)} disabled={running}>
          <option value="dijkstra">Dijkstra's Algorithm</option>
          <option value="astar">A* Search</option>
          <option value="bfs">Breadth-First Search</option>
          <option value="dfs">Depth-First Search</option>
        </select>
        <button onClick={visualize} disabled={running} className="btn-primary">
          {running ? 'Running...' : 'Visualize'}
        </button>
        <button onClick={clearGrid} disabled={running}>Clear Grid</button>
        <div className="legend">
          <span><div className="legend-box start"></div> Start</span>
          <span><div className="legend-box finish"></div> End</span>
          <span><div className="legend-box wall"></div> Wall</span>
          <span><div className="legend-box visited"></div> Visited</span>
          <span><div className="legend-box path"></div> Shortest Path</span>
        </div>
      </div>
      
      <div className="grid-container">
        {grid.map((row, rowIdx) => (
          <div key={rowIdx} className="grid-row">
            {row.map((node, nodeIdx) => {
              const { row, col, isStart, isEnd, isWall } = node;
              const extraClass = isStart ? 'node-start' : isEnd ? 'node-finish' : isWall ? 'node-wall' : '';
              return (
                <div
                  key={nodeIdx}
                  id={`node-${row}-${col}`}
                  className={`node ${extraClass}`}
                  onMouseDown={() => handleMouseDown(row, col)}
                  onMouseEnter={() => handleMouseEnter(row, col)}
                  onMouseUp={handleMouseUp}
                ></div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function getNewGridWithWallToggled(grid, row, col) {
  const newGrid = grid.slice();
  const node = newGrid[row][col];
  if (node.isStart || node.isEnd) return newGrid;
  const newNode = { ...node, isWall: !node.isWall };
  newGrid[row] = [...newGrid[row]];
  newGrid[row][col] = newNode;
  return newGrid;
}