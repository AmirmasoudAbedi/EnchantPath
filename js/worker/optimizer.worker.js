import { findOptimalPath } from '../core/optimizer.js';

self.onmessage = function (event) {
  const { books } = event.data;
  
  if (!books || books.length === 0) return;
  
  try {
    const result = findOptimalPath(books);
    self.postMessage({ success: true, result });
  } catch (error) {
    self.postMessage({ success: false, error: error.message });
  }
};