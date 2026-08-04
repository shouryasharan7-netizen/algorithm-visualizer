import { Routes, Route, Link } from 'react-router-dom'
import PathfindingVisualizer from './components/PathfindingVisualizer'
import SortingVisualizer from './components/SortingVisualizer'
import NeuralNetVisualizer from './components/NeuralNetVisualizer'
import './App.css'

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <h1>⚡ Algorithm Visualizer</h1>
        <div className="nav-links">
          <Link to="/">Pathfinding</Link>
          <Link to="/sorting">Sorting</Link>
          <Link to="/neuralnet">Neural Net</Link>
        </div>
      </nav>
      
      <Routes>
        <Route path="/" element={<PathfindingVisualizer />} />
        <Route path="/sorting" element={<SortingVisualizer />} />
        <Route path="/neuralnet" element={<NeuralNetVisualizer />} />
      </Routes>
    </div>
  )
}

export default App