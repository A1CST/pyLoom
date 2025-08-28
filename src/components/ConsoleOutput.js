import React, { useEffect, useRef } from 'react';
import { useConsole } from '../context/ConsoleContext';

const ConsoleOutput = () => {
  const { messages } = useConsole();
  const consoleRef = useRef(null);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="console-output">
      <div className="console-header">Console Output</div>
      <div id="console-content" ref={consoleRef}>
        {messages.map((msg, index) => (
          <div key={index} className={`console-${msg.type}`}>
            {msg.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConsoleOutput;