import { useState, useEffect, useRef } from 'react';
import { generateArray, bubbleSort, quickSort, mergeSort } from '../algorithms/sorting';

const ANIMATION_SPEED = 15;
const PRIMARY_COLOR = '#0ea5e9';
const SECONDARY_COLOR = '#f59e0b';
const SORTED_COLOR = '#10b981';

export default function SortingVisualizer() {
  const [array, setArray] = useState([]);
  const [running, setRunning] = useState(false);
  const [algo, setAlgo] = useState('bubble');
  const containerRef = useRef(null);
  
  useEffect(() => resetArray(), []);
  
  const resetArray = () => {
    if (running) return;
    const arr = generateArray(60);
    setArray(arr);
    const bars = containerRef.current?.children;
    if (bars) {
      for (let i = 0; i < bars.length; i++) {
        bars[i].style.backgroundColor = PRIMARY_COLOR;
      }
    }
  };
  
  const runSort = () => {
    if (running) return;
    setRunning(true);
    
    let result;
    switch(algo) {
      case 'quick': result = quickSort(array); break;
      case 'merge': result = mergeSort(array); break;
      default: result = bubbleSort(array);
    }
    
    animate(result.animations);
  };
  
  const animate = (animations) => {
    const bars = containerRef.current.children;
    
    for (let i = 0; i < animations.length; i++) {
      const { type, indices, index, value } = animations[i];
      
      setTimeout(() => {
        if (type === 'compare') {
          const [barOneIdx, barTwoIdx] = indices;
          bars[barOneIdx].style.backgroundColor = SECONDARY_COLOR;
          bars[barTwoIdx].style.backgroundColor = SECONDARY_COLOR;
          setTimeout(() => {
            bars[barOneIdx].style.backgroundColor = PRIMARY_COLOR;
            bars[barTwoIdx].style.backgroundColor = PRIMARY_COLOR;
          }, ANIMATION_SPEED);
        }
        else if (type === 'swap') {
          const [barOneIdx, barTwoIdx] = indices;
          const tempHeight = bars[barOneIdx].style.height;
          bars[barOneIdx].style.height = bars[barTwoIdx].style.height;
          bars[barTwoIdx].style.height = tempHeight;
        }
        else if (type === 'overwrite') {
          bars[index].style.height = `${value * 3}px`;
        }
        else if (type === 'sorted') {
          bars[index].style.backgroundColor = SORTED_COLOR;
        }
        else if (type === 'pivot') {
          bars[index].style.backgroundColor = '#ef4444';
        }
      }, i * ANIMATION_SPEED);
    }
    
    setTimeout(() => setRunning(false), animations.length * ANIMATION_SPEED + 300);
  };
  
  return (
    <div className="visualizer">
      <div className="controls">
        <select value={algo} onChange={e => setAlgo(e.target.value)} disabled={running}>
          <option value="bubble">Bubble Sort</option>
          <option value="quick">Quick Sort</option>
          <option value="merge">Merge Sort</option>
        </select>
        <button onClick={runSort} disabled={running} className="btn-primary">
          {running ? 'Sorting...' : 'Sort'}
        </button>
        <button onClick={resetArray} disabled={running}>Generate New Array</button>
      </div>
      
      <div className="array-container" ref={containerRef}>
        {array.map((item, idx) => (
          <div
            key={idx}
            className="array-bar"
            style={{ height: `${item.value * 3}px`, backgroundColor: PRIMARY_COLOR }}
          ></div>
        ))}
      </div>
    </div>
  );
}