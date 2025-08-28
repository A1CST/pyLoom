import React, { useEffect, useRef, useState } from 'react';
import { useGraph } from '../context/GraphContext';
import { useConsole } from '../context/ConsoleContext';

const CanvasContainer = ({ showMessage }) => {
  const canvasRef = useRef(null);
  const [initialized, setInitialized] = useState(false);
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 });
  const [controlPanelOpen, setControlPanelOpen] = useState(false);
  const [pneManagerOpen, setPneManagerOpen] = useState(false);
  const initAttemptedRef = useRef(false);
  
  // Fake PNE packages data
  const [pnePackages, setPnePackages] = useState([
    { id: 1, name: 'numpy-nodes', version: '1.2.5', description: 'NumPy mathematical operations for node graphs', enabled: true, category: 'Math' },
    { id: 2, name: 'pandas-processing', version: '0.8.3', description: 'Data manipulation and analysis nodes', enabled: true, category: 'Data' },
    { id: 3, name: 'opencv-vision', version: '2.1.0', description: 'Computer vision and image processing nodes', enabled: false, category: 'Vision' },
    { id: 4, name: 'sklearn-ml', version: '1.5.2', description: 'Machine learning algorithms and models', enabled: true, category: 'ML' },
    { id: 5, name: 'matplotlib-viz', version: '0.9.1', description: 'Data visualization and plotting nodes', enabled: false, category: 'Visualization' },
    { id: 6, name: 'requests-http', version: '2.3.4', description: 'HTTP requests and API integration nodes', enabled: true, category: 'Network' },
    { id: 7, name: 'json-parser', version: '1.0.8', description: 'JSON parsing and manipulation utilities', enabled: true, category: 'Utils' },
    { id: 8, name: 'crypto-hash', version: '0.5.2', description: 'Cryptographic hashing and encoding nodes', enabled: false, category: 'Security' },
    { id: 9, name: 'file-system', version: '1.4.1', description: 'File system operations and path utilities', enabled: true, category: 'System' },
    { id: 10, name: 'time-utils', version: '0.7.9', description: 'Date, time, and scheduling utilities', enabled: false, category: 'Utils' },
    { id: 11, name: 'regex-patterns', version: '1.1.3', description: 'Regular expression matching and text processing', enabled: true, category: 'Text' },
    { id: 12, name: 'database-sql', version: '2.0.1', description: 'SQL database connection and query nodes', enabled: false, category: 'Database' }
  ]);
  
  const { mainGraphRef, mainCanvasRef } = useGraph();
  const { addMessage } = useConsole();

  useEffect(() => {
    let mounted = true;
    
    // Show initial loading message
    addMessage(">>> Initializing canvas...", "info");
    
    // Wait for canvas to be available in DOM
    const initCanvas = () => {
      if (!mounted) return;
      
      if (canvasRef.current) {
        console.log("Canvas element found:", canvasRef.current);
        addMessage(">>> Canvas element ready", "success");
        setInitialized(true);
        
        // Initialize after DOM is ready
        setTimeout(() => {
          if (mounted) initializeLiteGraph();
        }, 100);
      } else {
        console.log("Canvas ref is null, waiting...");
        setTimeout(initCanvas, 200);
      }
    };
    
    // Start initialization after a short delay
    setTimeout(initCanvas, 100);
    
    // Cleanup function
    return () => {
      mounted = false;
    };
    
  }, []);

  // Register all node types
  const registerAllNodes = (LiteGraph, LGraphNode) => {
    addMessage(">>> Registering node types...", "info");
    
    try {
      // Basic nodes
      class ConstNode extends LGraphNode {
        constructor() {
          super();
          this.title = "Constant";
          this.size = [140, 80];
          this.addOutput("Value", "number");
          this.properties = { value: 1.0 };
          this.addWidget("number", "Value", this.properties.value, (v) => { 
            this.properties.value = v; 
          });
        }
        onExecute() {
          this.setOutputData(0, this.properties.value);
        }
      }
      LiteGraph.registerNodeType("basic/const", ConstNode);

      class WatchNode extends LGraphNode {
        constructor() {
          super();
          this.title = "Watch";
          this.size = [140, 60];
          this.addInput("Value", 0);
        }
        onExecute() {
          const value = this.getInputData(0);
          if (value !== undefined) {
            console.log("Watch:", value);
          }
        }
      }
      LiteGraph.registerNodeType("basic/watch", WatchNode);

      // Math nodes
      class SumNode extends LGraphNode {
        constructor() {
          super();
          this.title = "Sum";
          this.size = [140, 80];
          this.addInput("A", "number");
          this.addInput("B", "number");
          this.addOutput("Result", "number");
        }
        onExecute() {
          const a = this.getInputData(0) || 0;
          const b = this.getInputData(1) || 0;
          this.setOutputData(0, a + b);
        }
      }
      LiteGraph.registerNodeType("math/sum", SumNode);

      class MultiplyNode extends LGraphNode {
        constructor() {
          super();
          this.title = "Multiply";
          this.size = [140, 80];
          this.addInput("A", "number");
          this.addInput("B", "number");
          this.addOutput("Result", "number");
        }
        onExecute() {
          const a = this.getInputData(0) || 0;
          const b = this.getInputData(1) || 0;
          this.setOutputData(0, a * b);
        }
      }
      LiteGraph.registerNodeType("math/mul", MultiplyNode);

      addMessage(">>> Node types registered successfully", "success");
      
    } catch (error) {
      console.error("Error registering nodes:", error);
      addMessage(`>>> Node registration error: ${error.message}`, "warning");
    }
  };

  // Context menu handlers
  const showNodeContextMenu = (x, y) => {
    setContextMenu({ visible: true, x, y });
  };

  const hideContextMenu = () => {
    setContextMenu({ visible: false, x: 0, y: 0 });
  };

  // PNE Package management functions
  const togglePnePackage = (packageId) => {
    setPnePackages(prev => prev.map(pkg => 
      pkg.id === packageId 
        ? { ...pkg, enabled: !pkg.enabled }
        : pkg
    ));
    
    const pkg = pnePackages.find(p => p.id === packageId);
    const newState = !pkg.enabled;
    addMessage(`>>> ${pkg.name} ${newState ? 'enabled' : 'disabled'}`, newState ? 'success' : 'warning');
  };

  const addNodeToCanvas = (nodeType) => {
    if (!mainGraphRef.current || !window.LiteGraph) {
      addMessage(">>> Error: Canvas not ready", "error");
      return;
    }

    try {
      const node = window.LiteGraph.createNode(nodeType);
      if (node) {
        // Position node at context menu location or canvas center
        if (contextMenu.visible) {
          const canvasPos = mainCanvasRef.current.convertEventToCanvasOffset({
            clientX: contextMenu.x, 
            clientY: contextMenu.y
          });
          node.pos = [canvasPos[0], canvasPos[1]];
        } else {
          node.pos = [Math.random() * 200 + 100, Math.random() * 200 + 100];
        }
        
        mainGraphRef.current.add(node);
        mainCanvasRef.current.setDirty(true, true);
        addMessage(`>>> Added ${nodeType} node`, "success");
      } else {
        addMessage(`>>> Failed to create ${nodeType} node`, "error");
      }
    } catch (error) {
      console.error("Error adding node:", error);
      addMessage(`>>> Error adding node: ${error.message}`, "error");
    }

    hideContextMenu();
  };

  const initializeLiteGraph = () => {
    if (initAttemptedRef.current) return; // Prevent multiple initialization attempts
    initAttemptedRef.current = true;
    
    addMessage(">>> Checking for LiteGraph library...", "info");
    
    if (!window.LiteGraph) {
      addMessage(">>> LiteGraph not loaded, using fallback canvas", "warning");
      setupFallbackCanvas();
      return;
    }

    try {
      addMessage(">>> LiteGraph found, initializing...", "success");
      
      const LiteGraph = window.LiteGraph;
      const LGraph = LiteGraph.LGraph;
      const LGraphCanvas = LiteGraph.LGraphCanvas;
      const LGraphNode = LiteGraph.LGraphNode;
      
      // Register node types first
      registerAllNodes(LiteGraph, LGraphNode);
      
      // Create graph and canvas
      const graph = new LGraph();
      const canvas = new LGraphCanvas(canvasRef.current, graph);
      
      // Store references
      mainGraphRef.current = graph;
      mainCanvasRef.current = canvas;
      
      // Configure canvas
      canvas.background_color = '#2d2d2d';
      canvas.render_grid = true;
      canvas.grid_size = 20;
      canvas.gridcolor = '#444444';
      canvas.allow_dragcanvas = true;
      canvas.allow_dragnodes = true;
      canvas.resize();
      
      // Enable context menu
      canvas.allow_searchbox = true;
      canvas.getMenuOptions = function() {
        return [
          {
            content: "Add Node",
            callback: function(item, options, e, menu, node) {
              showNodeContextMenu(e.canvasX, e.canvasY);
            }
          }
        ];
      };
      
      // Set up global functions for other components to use
      window.addNodeToCanvas = addNodeToCanvas;
      
      addMessage(">>> LiteGraph canvas initialized successfully!", "success");
      addMessage(">>> Right-click canvas to add nodes", "info");
      addMessage(">>> Left-click nodes in left panel to add them", "info");
      addMessage(">>> Canvas is ready for use", "success");
      
    } catch (error) {
      console.error("LiteGraph initialization error:", error);
      addMessage(`>>> LiteGraph error: ${error.message}`, "error");
      addMessage(">>> Using fallback canvas", "info");
      setupFallbackCanvas();
    }
  };

  const setupFallbackCanvas = () => {
    addMessage(">>> Setting up basic canvas...", "info");
    
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      const canvas = canvasRef.current;
      
      // Set canvas size
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      // Draw grid background
      ctx.fillStyle = '#2d2d2d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 1;
      
      const gridSize = 20;
      
      // Vertical lines
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      // Horizontal lines
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      
      // Add some text
      ctx.fillStyle = '#fff';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Canvas Ready', canvas.width / 2, canvas.height / 2);
      ctx.fillText('Right-click to add nodes (when LiteGraph loads)', canvas.width / 2, canvas.height / 2 + 30);
      
      addMessage(">>> Basic canvas ready", "success");
    }
  };

  const handleCanvasClick = (e) => {
    hideContextMenu(); // Hide context menu on left click
    
    if (mainCanvasRef.current) {
      addMessage(">>> Canvas clicked - LiteGraph available", "info");
    } else {
      addMessage(">>> Canvas clicked - basic mode", "info");
      addMessage(">>> Refresh page to retry LiteGraph loading", "warning");
    }
  };

  const handleCanvasRightClick = (e) => {
    e.preventDefault(); // Prevent browser context menu
    
    if (!mainCanvasRef.current) {
      addMessage(">>> Right-click detected but LiteGraph not available", "warning");
      return;
    }
    
    // Show our custom context menu
    showNodeContextMenu(e.clientX, e.clientY);
    addMessage(">>> Context menu opened", "info");
  };

  const executeWorkflow = () => {
    addMessage(">>> Execute button clicked", "info");
    
    if (mainGraphRef.current) {
      try {
        mainGraphRef.current.runStep();
        addMessage(">>> Workflow executed successfully", "success");
        if (showMessage) {
          showMessage('Success', 'Workflow executed!', 'success');
        }
      } catch (err) {
        addMessage(`>>> Execution error: ${err.message}`, "error");
      }
    } else {
      addMessage(">>> No graph available - LiteGraph not loaded", "warning");
      if (showMessage) {
        showMessage('Info', 'Canvas is in basic mode. Refresh to retry LiteGraph loading.', 'info');
      }
    }
  };

  return (
    <div className="canvas-container">
      <div className="canvas-area">
        {!initialized && (
          <div style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            padding: '40px', 
            color: '#3498db', 
            textAlign: 'center',
            background: '#2d2d2d',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10
          }}>
            <h2>Initializing Canvas...</h2>
            <p>Setting up the node graph editor...</p>
            <div style={{ marginTop: '20px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                border: '3px solid #3498db', 
                borderTop: '3px solid transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto'
              }}></div>
            </div>
          </div>
        )}
        
        <canvas 
          ref={canvasRef}
          id="graph-canvas"
          onClick={handleCanvasClick}
          onContextMenu={handleCanvasRightClick}
          style={{ 
            width: '100%', 
            height: '100%',
            cursor: 'crosshair',
            background: '#2d2d2d',
            display: 'block'
          }}
        />
        
        {contextMenu.visible && (
          <div
            style={{
              position: 'fixed',
              left: contextMenu.x,
              top: contextMenu.y,
              background: '#3a3a3a',
              border: '1px solid #555',
              borderRadius: '4px',
              padding: '5px 0',
              zIndex: 1000,
              minWidth: '150px'
            }}
            onMouseLeave={hideContextMenu}
          >
            {[
              { type: 'basic/const', label: 'Constant' },
              { type: 'basic/watch', label: 'Watch' },
              { type: 'math/sum', label: 'Sum' },
              { type: 'math/mul', label: 'Multiply' }
            ].map(({ type, label }) => (
              <div
                key={type}
                style={{ 
                  padding: '8px 15px', 
                  cursor: 'pointer', 
                  fontSize: '13px', 
                  color: '#ccc',
                  transition: 'background-color 0.2s'
                }}
                onClick={() => addNodeToCanvas(type)}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#4a90e2'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                {label}
              </div>
            ))}
          </div>
        )}
        
        {/* Control Panel Modal */}
        {controlPanelOpen && (
          <>
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 1000
              }}
              onClick={() => setControlPanelOpen(false)}
            />
            <div
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#2a2a2a',
                border: '1px solid #555',
                borderRadius: '8px',
                padding: '0',
                zIndex: 1001,
                width: '600px',
                maxHeight: '80vh',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{
                padding: '20px',
                borderBottom: '1px solid #555',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#333'
              }}>
                <h2 style={{ margin: 0, color: '#fff', fontSize: '18px' }}>
                  🎛️ Control Panel
                </h2>
                <button
                  onClick={() => setControlPanelOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ccc',
                    fontSize: '20px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: '4px'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#555'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ×
                </button>
              </div>

              {/* Modal Content */}
              <div style={{
                padding: '20px',
                maxHeight: 'calc(80vh - 80px)',
                overflowY: 'auto'
              }}>
                
                {/* Environment Variables Section */}
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ color: '#4a90e2', marginBottom: '15px', fontSize: '16px' }}>
                    🌍 Environment Variables
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Set Environment Variables clicked', 'info')}>
                      Set ENV Variables
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Change ENV clicked', 'info')}>
                      Change ENV
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> View Current ENV clicked', 'info')}>
                      View Current ENV
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Clear ENV clicked', 'info')}>
                      Clear ENV
                    </button>
                  </div>
                </div>

                {/* Scripts Management Section */}
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ color: '#27ae60', marginBottom: '15px', fontSize: '16px' }}>
                    📜 Scripts Management
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Import Script clicked', 'info')}>
                      Import Script
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Export Script clicked', 'info')}>
                      Export Script
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Save Current Script clicked', 'info')}>
                      Save Current
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Load Script clicked', 'info')}>
                      Load Script
                    </button>
                  </div>
                </div>

                {/* API Scripts Section */}
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ color: '#e74c3c', marginBottom: '15px', fontSize: '16px' }}>
                    🔌 API Scripts
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Import API Script clicked', 'info')}>
                      Import API Script
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Export API Script clicked', 'info')}>
                      Export API Script
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> API Templates clicked', 'info')}>
                      API Templates
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Test API clicked', 'info')}>
                      Test API
                    </button>
                  </div>
                </div>

                {/* Settings Section */}
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ color: '#f39c12', marginBottom: '15px', fontSize: '16px' }}>
                    ⚙️ Settings
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> General Settings clicked', 'info')}>
                      General Settings
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Canvas Settings clicked', 'info')}>
                      Canvas Settings
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Node Settings clicked', 'info')}>
                      Node Settings
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Reset Settings clicked', 'info')}>
                      Reset Settings
                    </button>
                  </div>
                </div>

                {/* Python Node Extensions Section */}
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ color: '#16a085', marginBottom: '15px', fontSize: '16px' }}>
                    🐍 Python Node Extensions (PNE)
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button 
                      className="control-panel-btn" 
                      onClick={() => {
                        setPneManagerOpen(true);
                        addMessage('>>> PNE Manager opened', 'info');
                      }}
                      style={{ 
                        background: '#16a085',
                        color: 'white',
                        border: '1px solid #16a085'
                      }}
                    >
                      Manage PNE
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Install PNE Package clicked', 'info')}>
                      Install Package
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Update All PNE clicked', 'info')}>
                      Update All
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> PNE Documentation clicked', 'info')}>
                      Documentation
                    </button>
                  </div>
                </div>

                {/* Additional Tools Section */}
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ color: '#9b59b6', marginBottom: '15px', fontSize: '16px' }}>
                    🛠️ Additional Tools
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Debug Mode clicked', 'info')}>
                      Debug Mode
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Performance Monitor clicked', 'info')}>
                      Performance Monitor
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Export Logs clicked', 'info')}>
                      Export Logs
                    </button>
                    <button className="control-panel-btn" onClick={() => addMessage('>>> Clear Cache clicked', 'info')}>
                      Clear Cache
                    </button>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div style={{
                padding: '15px 20px',
                borderTop: '1px solid #555',
                backgroundColor: '#333',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button
                  onClick={() => addMessage('>>> Apply Settings clicked', 'info')}
                  style={{
                    background: '#27ae60',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Apply
                </button>
                <button
                  onClick={() => setControlPanelOpen(false)}
                  style={{
                    background: '#7f8c8d',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
        
        {/* PNE Manager Modal */}
        {pneManagerOpen && (
          <>
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                zIndex: 1002
              }}
              onClick={() => setPneManagerOpen(false)}
            />
            <div
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#2a2a2a',
                border: '1px solid #555',
                borderRadius: '8px',
                padding: '0',
                zIndex: 1003,
                width: '500px',
                maxHeight: '70vh',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* PNE Modal Header */}
              <div style={{
                padding: '15px 20px',
                borderBottom: '1px solid #555',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#16a085'
              }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '16px' }}>
                  🐍 Python Node Extensions Manager
                </h3>
                <button
                  onClick={() => setPneManagerOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    fontSize: '18px',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: '4px'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ×
                </button>
              </div>

              {/* PNE Package Stats */}
              <div style={{
                padding: '15px 20px',
                backgroundColor: '#333',
                borderBottom: '1px solid #555',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ color: '#ccc', fontSize: '13px' }}>
                  <strong>{pnePackages.filter(pkg => pkg.enabled).length}</strong> enabled / <strong>{pnePackages.length}</strong> total packages
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="control-panel-btn"
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                    onClick={() => addMessage('>>> Refresh packages clicked', 'info')}
                  >
                    Refresh
                  </button>
                  <button
                    className="control-panel-btn"
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                    onClick={() => addMessage('>>> Install new package clicked', 'info')}
                  >
                    Install New
                  </button>
                </div>
              </div>

              {/* PNE Package List */}
              <div style={{
                maxHeight: 'calc(70vh - 140px)',
                overflowY: 'auto',
                padding: '10px'
              }}>
                {pnePackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px',
                      marginBottom: '8px',
                      backgroundColor: pkg.enabled ? '#2d4a3e' : '#3a3a3a',
                      border: `1px solid ${pkg.enabled ? '#16a085' : '#555'}`,
                      borderRadius: '6px',
                      transition: 'all 0.2s'
                    }}
                  >
                    {/* Package Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ 
                          color: pkg.enabled ? '#1abc9c' : '#ccc',
                          fontWeight: 'bold',
                          fontSize: '14px'
                        }}>
                          {pkg.name}
                        </span>
                        <span style={{ 
                          color: '#888',
                          fontSize: '11px',
                          marginLeft: '8px',
                          padding: '2px 6px',
                          backgroundColor: '#444',
                          borderRadius: '3px'
                        }}>
                          v{pkg.version}
                        </span>
                        <span style={{ 
                          color: '#666',
                          fontSize: '10px',
                          marginLeft: '8px',
                          padding: '1px 4px',
                          backgroundColor: '#555',
                          borderRadius: '2px'
                        }}>
                          {pkg.category}
                        </span>
                      </div>
                      <div style={{ 
                        color: '#aaa',
                        fontSize: '12px',
                        lineHeight: '1.3'
                      }}>
                        {pkg.description}
                      </div>
                    </div>

                    {/* Toggle Switch */}
                    <div style={{ marginLeft: '12px' }}>
                      <button
                        onClick={() => togglePnePackage(pkg.id)}
                        style={{
                          background: pkg.enabled ? '#27ae60' : '#7f8c8d',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          transition: 'background-color 0.2s'
                        }}
                      >
                        {pkg.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* PNE Modal Footer */}
              <div style={{
                padding: '12px 20px',
                borderTop: '1px solid #555',
                backgroundColor: '#333',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px'
              }}>
                <button
                  onClick={() => addMessage('>>> Apply PNE changes clicked', 'info')}
                  style={{
                    background: '#16a085',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Apply Changes
                </button>
                <button
                  onClick={() => setPneManagerOpen(false)}
                  style={{
                    background: '#7f8c8d',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
        
        <div className="workflow-controls">
          <button 
            className="execute-workflow-btn"
            onClick={executeWorkflow}
            title="Execute workflow"
          >
            Execute Workflow
          </button>
          <button 
            onClick={() => {
              setControlPanelOpen(true);
              addMessage('>>> Control Panel opened', 'info');
            }}
            style={{
              background: '#9b59b6',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              marginLeft: '10px'
            }}
            title="Open Control Panel"
          >
            Control Panel
          </button>
          <button 
            onClick={() => window.location.reload()}
            style={{
              background: '#f39c12',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              marginLeft: '10px'
            }}
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  );
};

export default CanvasContainer;