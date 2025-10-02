require('@testing-library/jest-dom');

// Mock fetch globally
global.fetch = jest.fn();

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock;

// Mock IndexedDB
const indexedDBMock = {
  openDB: jest.fn(() => Promise.resolve({
    get: jest.fn(),
    put: jest.fn(),
    add: jest.fn(),
    delete: jest.fn(),
    getAll: jest.fn(),
    clear: jest.fn(),
    createObjectStore: jest.fn(),
    transaction: jest.fn(() => ({
      objectStore: jest.fn(() => indexedDBMock)
    }))
  })),
  deleteDB: jest.fn(),
};
global.indexedDB = indexedDBMock;

// Mock navigator
Object.defineProperty(window, 'navigator', {
  value: {
    onLine: true,
    serviceWorker: {
      register: jest.fn(() => Promise.resolve({
        active: { postMessage: jest.fn() },
        waiting: null,
        addEventListener: jest.fn()
      })),
      ready: Promise.resolve({
        pushManager: {
          subscribe: jest.fn(() => Promise.resolve({}))
        }
      })
    },
    vibration: jest.fn(),
    geolocation: {
      getCurrentPosition: jest.fn()
    }
  },
  writable: true
});

// Mock Notification API
global.Notification = {
  permission: 'granted',
  requestPermission: jest.fn(() => Promise.resolve('granted'))
};

// Mock WebSocket
global.WebSocket = jest.fn(() => ({
  addEventListener: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
  readyState: 1
}));

// Mock io (socket.io client)
global.io = jest.fn(() => ({
  on: jest.fn(),
  emit: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn()
}));

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock FileReader
global.FileReader = jest.fn(() => ({
  readAsDataURL: jest.fn(),
  onload: null,
  onerror: null,
  result: 'data:image/png;base64,mockdata'
}));

// Mock HTML elements
global.HTMLCanvasElement.prototype.getContext = jest.fn(() => ({
  fillRect: jest.fn(),
  clearRect: jest.fn(),
  getImageData: jest.fn(() => ({ data: new Array(4) })),
  putImageData: jest.fn(),
  createImageData: jest.fn(() => ({ data: new Array(4) })),
  setTransform: jest.fn(),
  drawImage: jest.fn(),
  save: jest.fn(),
  fillText: jest.fn(),
  restore: jest.fn()
}));