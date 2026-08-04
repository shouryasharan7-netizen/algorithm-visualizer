export const generateArray = (size = 50) => {
  return Array.from({ length: size }, () => ({
    value: Math.floor(Math.random() * 100) + 5,
    state: 'default'
  }));
};

export function bubbleSort(arr) {
  const animations = [];
  const array = arr.map(a => ({...a}));
  const n = array.length;
  
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      animations.push({ type: 'compare', indices: [j, j + 1] });
      if (array[j].value > array[j + 1].value) {
        animations.push({ type: 'swap', indices: [j, j + 1] });
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
      }
    }
    animations.push({ type: 'sorted', index: n - 1 - i });
  }
  animations.push({ type: 'sorted', index: 0 });
  return { animations, sortedArray: array };
}

export function quickSort(arr) {
  const animations = [];
  const array = arr.map(a => ({...a}));
  
  function partition(low, high) {
    const pivot = array[high].value;
    animations.push({ type: 'pivot', index: high });
    let i = low - 1;
    
    for (let j = low; j < high; j++) {
      animations.push({ type: 'compare', indices: [j, high] });
      if (array[j].value < pivot) {
        i++;
        animations.push({ type: 'swap', indices: [i, j] });
        [array[i], array[j]] = [array[j], array[i]];
      }
    }
    animations.push({ type: 'swap', indices: [i + 1, high] });
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    return i + 1;
  }
  
  function qs(low, high) {
    if (low < high) {
      const pi = partition(low, high);
      animations.push({ type: 'sorted', index: pi });
      qs(low, pi - 1);
      qs(pi + 1, high);
    }
  }
  
  qs(0, array.length - 1);
  for (let i = 0; i < array.length; i++) {
    animations.push({ type: 'sorted', index: i });
  }
  return { animations, sortedArray: array };
}

export function mergeSort(arr) {
  const animations = [];
  const array = arr.map(a => a.value);
  const auxiliaryArray = array.slice();
  
  function mergeSortHelper(mainArray, startIdx, endIdx, auxiliaryArray) {
    if (startIdx === endIdx) return;
    const middleIdx = Math.floor((startIdx + endIdx) / 2);
    mergeSortHelper(auxiliaryArray, startIdx, middleIdx, mainArray);
    mergeSortHelper(auxiliaryArray, middleIdx + 1, endIdx, mainArray);
    doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray);
  }
  
  function doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray) {
    let k = startIdx, i = startIdx, j = middleIdx + 1;
    
    while (i <= middleIdx && j <= endIdx) {
      animations.push({ type: 'compare', indices: [i, j] });
      if (auxiliaryArray[i] <= auxiliaryArray[j]) {
        animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[i] });
        mainArray[k++] = auxiliaryArray[i++];
      } else {
        animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[j] });
        mainArray[k++] = auxiliaryArray[j++];
      }
    }
    while (i <= middleIdx) {
      animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[i] });
      mainArray[k++] = auxiliaryArray[i++];
    }
    while (j <= endIdx) {
      animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[j] });
      mainArray[k++] = auxiliaryArray[j++];
    }
  }
  
  mergeSortHelper(array, 0, array.length - 1, auxiliaryArray);
  for (let i = 0; i < array.length; i++) {
    animations.push({ type: 'sorted', index: i });
  }
  return { animations, sortedArray: array.map((v, i) => ({ value: v, state: 'sorted' })) };
}