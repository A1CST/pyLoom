import React, { useState, useEffect } from 'react';
import TopNavigation from './components/TopNavigation';
import SecondaryNavigation from './components/SecondaryNavigation';
import TPSSlider from './components/TPSSlider';
import MainContainer from './components/MainContainer';
import GlobalConsole from './components/GlobalConsole';
import MessageBox from './components/MessageBox';
import { GraphProvider } from './context/GraphContext';
import { ConsoleProvider } from './context/ConsoleContext';
import './App.css';

function App() {
  const [tpsValue, setTpsValue] = useState(20);
  const [message, setMessage] = useState(null);
  
  const showMessage = (title, text, type = 'success') => {
    setMessage({ title, text, type });
    if (type === 'success') {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const closeMessage = () => {
    setMessage(null);
  };

  return (
    <ConsoleProvider>
      <GraphProvider>
        <div className="App">
          <TopNavigation />
          <SecondaryNavigation />
          <TPSSlider value={tpsValue} onChange={setTpsValue} />
          <MainContainer showMessage={showMessage} />
          <GlobalConsole />
          {message && (
            <MessageBox 
              title={message.title}
              message={message.text}
              type={message.type}
              onClose={closeMessage}
            />
          )}
        </div>
      </GraphProvider>
    </ConsoleProvider>
  );
}

export default App;