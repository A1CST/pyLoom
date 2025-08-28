import React, { useEffect, useRef } from 'react';
import { useConsole } from '../context/ConsoleContext';

const GlobalConsole = () => {
  const { globalMessages } = useConsole();
  const consoleRef = useRef(null);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [globalMessages]);

  return (
    <div className="global-console-output">
      <div className="console-header">Global Console</div>
      <div id="global-console-content" className="console-content-area" ref={consoleRef}>
        {globalMessages.map((msg, index) => (
          <div key={index} className={`console-${msg.type}`}>
            {msg.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GlobalConsole;