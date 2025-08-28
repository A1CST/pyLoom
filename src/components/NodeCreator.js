import React, { useState, useEffect, useRef } from 'react';
import { useGraph } from '../context/GraphContext';
import { useConsole } from '../context/ConsoleContext';

const NodeCreator = ({ showMessage }) => {
  const [nodeTitle, setNodeTitle] = useState('');
  const [inputs, setInputs] = useState([]);
  const [outputs, setOutputs] = useState([]);
  const canvasRef = useRef(null);
  
  const { subGraphRef, subCanvasRef, addCustomNode } = useGraph();
  const { addMessage } = useConsole();

  useEffect(() => {
    // Initialize sub-canvas for node creator
    const initializeSubCanvas = async () => {
      if (!window.LiteGraph) return;

      const LiteGraph = window.LiteGraph;
      const LGraphCanvas = window.LGraphCanvas;
      const LGraph = window.LGraph;

      const subGraph = new LGraph();
      const subCanvas = new LGraphCanvas(canvasRef.current, subGraph);

      subGraphRef.current = subGraph;
      subCanvasRef.current = subCanvas;

      // Configure sub canvas
      subCanvas.background_color = '#2d2d2d';
      subCanvas.gridcolor = '#444';
      subCanvas.show_info = true;
      subCanvas.show_fps = true;
      subCanvas.antialias = true;

      subGraph.start();
    };

    initializeSubCanvas();

    return () => {
      if (subGraphRef.current) {
        subGraphRef.current.stop();
      }
    };
  }, []);

  const addInput = () => {
    setInputs([...inputs, { name: '', type: 'number' }]);
    addMessage(">>> Added input field", "info");
  };

  const addOutput = () => {
    setOutputs([...outputs, { name: '', type: 'number' }]);
    addMessage(">>> Added output field", "info");
  };

  const removeInput = (index) => {
    setInputs(inputs.filter((_, i) => i !== index));
  };

  const removeOutput = (index) => {
    setOutputs(outputs.filter((_, i) => i !== index));
  };

  const updateInput = (index, field, value) => {
    const newInputs = [...inputs];
    newInputs[index][field] = value;
    setInputs(newInputs);
  };

  const updateOutput = (index, field, value) => {
    const newOutputs = [...outputs];
    newOutputs[index][field] = value;
    setOutputs(newOutputs);
  };

  const generateNode = () => {
    if (!nodeTitle.trim()) {
      showMessage('Error', 'Please enter a node title', 'error');
      return;
    }

    // Filter out empty inputs/outputs
    const validInputs = inputs.filter(input => input.name.trim());
    const validOutputs = outputs.filter(output => output.name.trim());

    // Serialize the sub-graph if it exists
    const subgraphData = subGraphRef.current ? subGraphRef.current.serialize() : null;

    // Build the final JSON object
    const nodeDefinition = {
      id: `custom-node-${Date.now()}`,
      title: nodeTitle,
      inputs: validInputs,
      outputs: validOutputs,
      subgraph: subgraphData,
      createdAt: new Date().toISOString()
    };

    // Add to custom nodes
    addCustomNode(nodeDefinition);

    // Show success message
    showMessage('Success', `Node "${nodeTitle}" generated successfully!`, 'success');

    // Update console
    addMessage(`>>> Generated custom node: ${nodeTitle}`, "success");
    addMessage(`>>> Inputs: ${validInputs.length}, Outputs: ${validOutputs.length}`, "info");

    // Clear the form
    setNodeTitle('');
    setInputs([]);
    setOutputs([]);

    // Switch back to main editor after a delay
    setTimeout(() => {
      const event = new CustomEvent('tabSwitch', { detail: { tabId: 'main-editor' } });
      window.dispatchEvent(event);
    }, 1000);
  };

  return (
    <div className="node-creator-layout">
      {/* Form Column */}
      <div className="form-column">
        <div className="form-group">
          <label className="form-label" htmlFor="new-node-title">Node Title</label>
          <input
            type="text"
            id="new-node-title"
            className="form-input"
            placeholder="Enter node title..."
            value={nodeTitle}
            onChange={(e) => setNodeTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Inputs</label>
          <div id="inputs-container">
            {inputs.map((input, index) => (
              <div key={index} className="io-item">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Input name"
                  value={input.name}
                  onChange={(e) => updateInput(index, 'name', e.target.value)}
                />
                <select
                  className="form-select"
                  value={input.type}
                  onChange={(e) => updateInput(index, 'type', e.target.value)}
                >
                  <option value="number">Number</option>
                  <option value="string">String</option>
                  <option value="boolean">Boolean</option>
                  <option value="array">Array</option>
                  <option value="object">Object</option>
                </select>
                <button
                  className="remove-io-btn"
                  onClick={() => removeInput(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button className="form-button secondary" onClick={addInput}>
            Add Input
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Outputs</label>
          <div id="outputs-container">
            {outputs.map((output, index) => (
              <div key={index} className="io-item">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Output name"
                  value={output.name}
                  onChange={(e) => updateOutput(index, 'name', e.target.value)}
                />
                <select
                  className="form-select"
                  value={output.type}
                  onChange={(e) => updateOutput(index, 'type', e.target.value)}
                >
                  <option value="number">Number</option>
                  <option value="string">String</option>
                  <option value="boolean">Boolean</option>
                  <option value="array">Array</option>
                  <option value="object">Object</option>
                </select>
                <button
                  className="remove-io-btn"
                  onClick={() => removeOutput(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button className="form-button secondary" onClick={addOutput}>
            Add Output
          </button>
        </div>

        <button className="generate-btn" onClick={generateNode}>
          Generate Node
        </button>
      </div>

      {/* Canvas Column */}
      <div className="canvas-column">
        <canvas ref={canvasRef} id="sub-graph-canvas" />
      </div>
    </div>
  );
};

export default NodeCreator;