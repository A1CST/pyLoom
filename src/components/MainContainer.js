import React, { useState, useEffect } from 'react';
import MainEditor from './MainEditor';
import NodeCreator from './NodeCreator';

const MainContainer = ({ showMessage }) => {
  const [activeTab, setActiveTab] = useState('main-editor');

  useEffect(() => {
    const handleTabSwitch = (event) => {
      setActiveTab(event.detail.tabId);
    };

    window.addEventListener('tabSwitch', handleTabSwitch);
    return () => {
      window.removeEventListener('tabSwitch', handleTabSwitch);
    };
  }, []);

  return (
    <div className="main-container">
      {/* Main Editor Tab Content */}
      <div 
        className={`tab-content ${activeTab === 'main-editor' ? 'active' : ''}`} 
        id="main-editor-content"
      >
        <MainEditor showMessage={showMessage} />
      </div>

      {/* Node Creator Tab Content */}
      <div 
        className={`tab-content ${activeTab === 'node-creator' ? 'active' : ''}`} 
        id="node-creator-content"
      >
        <NodeCreator showMessage={showMessage} />
      </div>
    </div>
  );
};

export default MainContainer;