import React, { createContext, useContext, useState } from 'react';

const ConsoleContext = createContext();

export const useConsole = () => {
  const context = useContext(ConsoleContext);
  if (!context) {
    throw new Error('useConsole must be used within a ConsoleProvider');
  }
  return context;
};

export const ConsoleProvider = ({ children }) => {
  const [messages, setMessages] = useState([
    { text: "Python 3.9.0 (default, Oct 6 2020, 00:00:00)", type: "text" },
    { text: "[GCC 9.3.0] on linux", type: "text" },
    { text: 'Type "help", "copyright", "credits" or "license" for more information.', type: "text" },
    { text: ">>> Node Graph Editor Loading...", type: "info" },
    { text: ">>> ", type: "text" }
  ]);

  const [globalMessages, setGlobalMessages] = useState([
    { text: ">>> Node Graph Editor Starting...", type: "info" },
    { text: ">>> Loading LiteGraph library...", type: "text" }
  ]);

  const addMessage = (message, type = 'text') => {
    const newMessage = { text: message, type };
    setMessages(prev => [...prev, newMessage]);
    setGlobalMessages(prev => [...prev, newMessage]);
  };

  const value = {
    messages,
    globalMessages,
    addMessage
  };

  return (
    <ConsoleContext.Provider value={value}>
      {children}
    </ConsoleContext.Provider>
  );
};