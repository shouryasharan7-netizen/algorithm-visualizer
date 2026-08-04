export class NeuralNetwork {
  constructor(layerSizes = [3, 5, 5, 2]) {
    this.layerSizes = layerSizes;
    this.weights = [];
    this.biases = [];
    
    for (let i = 0; i < layerSizes.length - 1; i++) {
      const w = [];
      for (let j = 0; j < layerSizes[i + 1]; j++) {
        const row = [];
        for (let k = 0; k < layerSizes[i]; k++) {
          row.push((Math.random() * 2 - 1) * Math.sqrt(2 / layerSizes[i]));
        }
        w.push(row);
      }
      this.weights.push(w);
      this.biases.push(Array(layerSizes[i + 1]).fill(0).map(() => Math.random() * 2 - 1));
    }
  }
  
  sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }
  
  forward(inputs) {
    const frames = [];
    let current = [...inputs];
    
    frames.push({
      layer: 0,
      neurons: current.map(v => ({ activation: v, z: v })),
      activeWeights: []
    });
    
    for (let l = 0; l < this.weights.length; l++) {
      const nextLayer = [];
      const activeWeights = [];
      
      for (let j = 0; j < this.layerSizes[l + 1]; j++) {
        let z = this.biases[l][j];
        for (let i = 0; i < this.layerSizes[l]; i++) {
          z += current[i] * this.weights[l][j][i];
          activeWeights.push({ from: i, to: j, layer: l, weight: this.weights[l][j][i] });
        }
        const activation = l === this.weights.length - 1 ? z : this.sigmoid(z);
        nextLayer.push({ activation, z });
      }
      
      current = nextLayer.map(n => n.activation);
      frames.push({
        layer: l + 1,
        neurons: nextLayer,
        activeWeights
      });
    }
    return frames;
  }
}