import { useState, useEffect, useRef } from 'react';
import { NeuralNetwork } from '../algorithms/neuralnet';

const NODE_RADIUS = 18;
const LAYER_SPACING = 180;
const NODE_SPACING = 50;

export default function NeuralNetVisualizer() {
  const [nn] = useState(() => new NeuralNetwork([3, 5, 5, 2]));
  const [frames, setFrames] = useState([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef(null);
  
  const inputs = [0.8, 0.3, 0.5];
  
  useEffect(() => {
    const f = nn.forward(inputs);
    setFrames(f);
  }, [nn]);
  
  useEffect(() => { draw(); }, [currentFrame, frames]);
  
  useEffect(() => {
    if (!playing || currentFrame >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setCurrentFrame(c => c + 1), 1200);
    return () => clearTimeout(timer);
  }, [playing, currentFrame, frames]);
  
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || frames.length === 0) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    const frame = frames[currentFrame];
    const layerSizes = nn.layerSizes;
    const totalWidth = (layerSizes.length - 1) * LAYER_SPACING;
    const startX = (width - totalWidth) / 2;
    
    // Draw connections
    for (let l = 0; l < layerSizes.length - 1; l++) {
      const x1 = startX + l * LAYER_SPACING;
      const x2 = startX + (l + 1) * LAYER_SPACING;
      const yStart1 = (height - (layerSizes[l] - 1) * NODE_SPACING) / 2;
      const yStart2 = (height - (layerSizes[l + 1] - 1) * NODE_SPACING) / 2;
      
      for (let i = 0; i < layerSizes[l]; i++) {
        for (let j = 0; j < layerSizes[l + 1]; j++) {
          const isActive = l < currentFrame;
          const isCurrentLayer = l === currentFrame - 1;
          
          ctx.beginPath();
          ctx.moveTo(x1, yStart1 + i * NODE_SPACING);
          ctx.lineTo(x2, yStart2 + j * NODE_SPACING);
          
          if (isActive) {
            ctx.strokeStyle = isCurrentLayer ? 'rgba(14, 165, 233, 0.6)' : 'rgba(100, 116, 139, 0.2)';
            ctx.lineWidth = isCurrentLayer ? 2 : 1;
          } else {
            ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }
      }
    }
    
    // Draw nodes
    for (let l = 0; l < layerSizes.length; l++) {
      const x = startX + l * LAYER_SPACING;
      const yStart = (height - (layerSizes[l] - 1) * NODE_SPACING) / 2;
      const isActiveLayer = l <= currentFrame;
      
      for (let i = 0; i < layerSizes[l]; i++) {
        const y = yStart + i * NODE_SPACING;
        const neuron = frame?.neurons?.[i];
        
        ctx.beginPath();
        ctx.arc(x, y, NODE_RADIUS, 0, 2 * Math.PI);
        
        if (isActiveLayer && neuron) {
          const intensity = Math.min(Math.abs(neuron.activation), 1);
          const r = Math.floor(14 + intensity * 100);
          const g = Math.floor(165 + intensity * 60);
          const b = Math.floor(233);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 15;
        } else {
          ctx.fillStyle = '#1e293b';
          ctx.shadowBlur = 0;
        }
        
        ctx.fill();
        ctx.strokeStyle = isActiveLayer ? '#0ea5e9' : '#475569';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        if (isActiveLayer && neuron) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(neuron.activation.toFixed(2), x, y);
        }
      }
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      const labels = ['Input', 'Hidden 1', 'Hidden 2', 'Output'];
      ctx.fillText(labels[l] || `Layer ${l}`, x, height - 30);
    }
  };
  
  const startAnimation = () => {
    setCurrentFrame(0);
    setPlaying(true);
  };
  
  return (
    <div className="visualizer neural-visualizer">
      <div className="controls">
        <button onClick={startAnimation} disabled={playing} className="btn-primary">
          {playing ? 'Propagating...' : 'Run Forward Pass'}
        </button>
        <span className="frame-info">Layer {currentFrame} / {frames.length - 1}</span>
      </div>
      
      <div className="nn-info">
        <p>Input: [{inputs.join(', ')}]</p>
        <p>Architecture: {nn.layerSizes.join(' → ')}</p>
      </div>
      
      <canvas ref={canvasRef} width={800} height={400} className="nn-canvas"></canvas>
    </div>
  );
}