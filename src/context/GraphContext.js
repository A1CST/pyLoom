import React, { createContext, useContext, useState, useRef } from 'react';

const GraphContext = createContext();

export const useGraph = () => {
  const context = useContext(GraphContext);
  if (!context) {
    throw new Error('useGraph must be used within a GraphProvider');
  }
  return context;
};

export const GraphProvider = ({ children }) => {
  const [customNodes, setCustomNodes] = useState([]);
  const [nodeCounter, setNodeCounter] = useState(0);
  const [backendConnected, setBackendConnected] = useState(false);
  const mainGraphRef = useRef(null);
  const mainCanvasRef = useRef(null);
  const subGraphRef = useRef(null);
  const subCanvasRef = useRef(null);

  const backendUrl = 'http://127.0.0.1:5000';

  // Frontend Node Library
  const FRONTEND_NODE_LIBRARY = {
    "basic/const": "Constant",
    "basic/watch": "Watch",
    "basic/string": "String",
    "basic/boolean": "Boolean",
    "basic/main": "Main",
    "basic/end": "End",
    "math/sum": "Sum",
    "math/sub": "Subtract",
    "math/mul": "Multiply",
    "math/div": "Divide",
    "logic/and": "AND",
    "logic/or": "OR",
    "logic/not": "NOT",
    "logic/if": "If",
  };

  const addCustomNode = (nodeDefinition) => {
    setCustomNodes(prev => [...prev, nodeDefinition]);
    setNodeCounter(prev => prev + 1);
  };

  const value = {
    customNodes,
    setCustomNodes,
    nodeCounter,
    setNodeCounter,
    backendConnected,
    setBackendConnected,
    backendUrl,
    FRONTEND_NODE_LIBRARY,
    mainGraphRef,
    mainCanvasRef,
    subGraphRef,
    subCanvasRef,
    addCustomNode
  };

  return (
    <GraphContext.Provider value={value}>
      {children}
    </GraphContext.Provider>
  );
};