import React from 'react';
import { useGraph } from '../context/GraphContext';
import { useConsole } from '../context/ConsoleContext';

const LeftPanel = () => {
  const { FRONTEND_NODE_LIBRARY, customNodes, mainGraphRef, mainCanvasRef } = useGraph();
  const { addMessage } = useConsole();

  const handleNodeClick = (nodeType) => {
    if (mainGraphRef.current && mainCanvasRef.current) {
      const LiteGraph = window.LiteGraph;
      const newNode = LiteGraph.createNode(nodeType);
      
      if (newNode) {
        newNode.pos = [Math.random() * 400 + 100, Math.random() * 300 + 100];
        mainGraphRef.current.add(newNode);
        mainCanvasRef.current.setDirty(true, true);
        addMessage(`>>> Added node: ${FRONTEND_NODE_LIBRARY[nodeType]}`, "success");
      } else {
        addMessage(`>>> Failed to create node: ${nodeType}. Is it registered?`, "error");
      }
    }
  };

  return (
    <div className="left-panel">
      <div className="left-panel-top">
        <div className="panel-header">Node Library</div>
        <ul className="node-list">
          <div className="node-category">Basic Nodes</div>
          <li className="node-item" onClick={() => handleNodeClick("basic/const")}>Constant</li>
          <li className="node-item" onClick={() => handleNodeClick("basic/watch")}>Watch</li>
          <li className="node-item" onClick={() => handleNodeClick("basic/string")}>String</li>
          <li className="node-item" onClick={() => handleNodeClick("basic/boolean")}>Boolean</li>
          <li className="node-item" onClick={() => handleNodeClick("basic/main")}>Main</li>
          <li className="node-item" onClick={() => handleNodeClick("basic/end")}>End</li>
          
          <div className="node-category">Math Nodes</div>
          <li className="node-item" onClick={() => handleNodeClick("math/sum")}>Sum</li>
          <li className="node-item" onClick={() => handleNodeClick("math/sub")}>Subtract</li>
          <li className="node-item" onClick={() => handleNodeClick("math/mul")}>Multiply</li>
          <li className="node-item" onClick={() => handleNodeClick("math/div")}>Divide</li>
          
          <div className="node-category">Logic Nodes</div>
          <li className="node-item" onClick={() => handleNodeClick("logic/and")}>AND</li>
          <li className="node-item" onClick={() => handleNodeClick("logic/or")}>OR</li>
          <li className="node-item" onClick={() => handleNodeClick("logic/not")}>NOT</li>
          <li className="node-item" onClick={() => handleNodeClick("logic/if")}>If</li>
          
          <div className="node-category custom-nodes-category">Custom Nodes</div>
          <div id="custom-nodes-list">
            {customNodes.map((node, index) => (
              <li 
                key={index}
                className="node-item custom-node-item"
                onClick={() => handleNodeClick(`custom/${node.title.toLowerCase().replace(/\s+/g, '-')}`)}
              >
                {node.title}
              </li>
            ))}
            {customNodes.length === 0 && (
              <li className="node-item">No custom nodes</li>
            )}
          </div>
        </ul>
      </div>
      <div className="left-panel-bottom">
        <div className="panel-header">Recent Nodes</div>
        <ul className="node-list" id="recent-nodes">
          <li className="node-item">No recent nodes</li>
        </ul>
      </div>
    </div>
  );
};

export default LeftPanel;