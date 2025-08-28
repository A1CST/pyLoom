import React, { useState, useEffect } from 'react';

const RightPanel = () => {
  const [pythonScript, setPythonScript] = useState(`# Generated Python Script
# This script is automatically generated from the node graph
# Add nodes and execute workflow to generate code

def main():
    # Execute workflow to see generated code
    pass

if __name__ == "__main__":
    main()`);

  useEffect(() => {
    // Set up the global update function
    window.updatePythonScript = (newScript) => {
      console.log("RightPanel: Updating script with:", newScript.substring(0, 100) + "...");
      setPythonScript(newScript);
    };

    // Trigger initial update if the canvas is already initialized
    if (window.updateScriptRealtime) {
      setTimeout(() => {
        console.log("RightPanel: Triggering initial script update");
        window.updateScriptRealtime();
      }, 500);
    }

    // Cleanup
    return () => {
      window.updatePythonScript = null;
    };
  }, []);

  // Simple syntax highlighting
  const renderPythonCode = (code) => {
    return code.split('\n').map((line, index) => (
      <div key={index}>
        {line
          .replace(/(def|if|return|class|import|from|as|for|while|in|try|except|finally|with|pass)/g, '<span class="code-keyword">$1</span>')
          .replace(/(#.*$)/g, '<span class="code-comment">$1</span>')
          .replace(/(".*?"|'.*?')/g, '<span class="code-string">$1</span>')
          .replace(/(\b\d+\.?\d*\b)/g, '<span class="code-number">$1</span>')
          .replace(/(\w+)(?=\s*\()/g, '<span class="code-function">$1</span>')
        }
      </div>
    ));
  };

  return (
    <div className="right-panel">
      <div className="panel-header">Generated Python Script</div>
      <div className="code-editor" id="code-editor">
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
          {pythonScript}
        </pre>
      </div>
    </div>
  );
};

export default RightPanel;