import React, { useState } from 'react';

const SecondaryNavigation = () => {
  const [activeTab, setActiveTab] = useState('main-editor');
  const [tabs, setTabs] = useState([
    { id: 'main-editor', name: 'Untitled-1', active: true },
    { id: 'node-creator', name: 'Node Creator', active: false },
    { id: 'untitled-2', name: 'Untitled-2', active: false },
    { id: 'script-1', name: 'Script-1', active: false }
  ]);

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setTabs(tabs.map(tab => ({
      ...tab,
      active: tab.id === tabId
    })));
    
    // Trigger tab switch event
    const event = new CustomEvent('tabSwitch', { detail: { tabId } });
    window.dispatchEvent(event);
  };

  const handleTabClose = (e, tabId) => {
    e.stopPropagation();
    setTabs(tabs.filter(tab => tab.id !== tabId));
    
    // If we closed the active tab, make another tab active
    if (activeTab === tabId && tabs.length > 1) {
      const remainingTabs = tabs.filter(tab => tab.id !== tabId);
      if (remainingTabs.length > 0) {
        handleTabClick(remainingTabs[0].id);
      }
    }
  };

  return (
    <div className="secondary-nav">
      <div className="tab-container">
        {tabs.map(tab => (
          <div 
            key={tab.id}
            className={`tab ${tab.active ? 'active' : ''}`}
            data-tab={tab.id}
            onClick={() => handleTabClick(tab.id)}
          >
            <span>{tab.name}</span>
            <button 
              className="tab-close"
              onClick={(e) => handleTabClose(e, tab.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button className="new-tab-button">+</button>
    </div>
  );
};

export default SecondaryNavigation;