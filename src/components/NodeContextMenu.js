import React, { useState, useEffect } from 'react';

const NodeContextMenu = ({ visible, x, y, onNodeSelect, onClose, nodeLibrary }) => {
  const [activeTab, setActiveTab] = useState('required');
  const [recentNodes, setRecentNodes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchInputRef = React.useRef(null);

  // Load recently used nodes from cookies on component mount
  useEffect(() => {
    const savedRecent = getCookie('recentNodes');
    if (savedRecent) {
      try {
        setRecentNodes(JSON.parse(savedRecent));
      } catch (error) {
        console.warn('Failed to parse recent nodes from cookies:', error);
        setRecentNodes([]);
      }
    }
  }, []);

  // Auto-focus search input when menu opens and reset search
  useEffect(() => {
    if (visible && searchInputRef.current) {
      setSearchQuery(''); // Clear search when menu opens
      setTimeout(() => {
        searchInputRef.current.focus();
      }, 100);
    }
  }, [visible]);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const results = [];
      
      Object.entries(nodeLibrary).forEach(([type, name]) => {
        if (name.toLowerCase().includes(query) || type.toLowerCase().includes(query)) {
          results.push({ type, name, score: name.toLowerCase().indexOf(query) });
        }
      });
      
      // Sort by relevance (exact matches first, then by position)
      results.sort((a, b) => a.score - b.score);
      setSearchResults(results.slice(0, 10)); // Show top 10 results
      
      if (results.length > 0 && activeTab !== 'search') {
        setActiveTab('search');
      }
    } else {
      setSearchResults([]);
      if (activeTab === 'search') {
        setActiveTab('required');
      }
    }
  }, [searchQuery, nodeLibrary, activeTab]);

  // Cookie helper functions
  const setCookie = (name, value, days = 30) => {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
  };

  const getCookie = (name) => {
    return document.cookie.split('; ').reduce((r, v) => {
      const parts = v.split('=');
      return parts[0] === name ? decodeURIComponent(parts[1]) : r;
    }, '');
  };

  // Add node to recent list and save to cookies
  const addToRecent = (nodeType) => {
    const nodeInfo = {
      type: nodeType,
      name: nodeLibrary[nodeType] || nodeType,
      timestamp: Date.now()
    };

    setRecentNodes(prev => {
      // Remove if already exists to avoid duplicates
      const filtered = prev.filter(node => node.type !== nodeType);
      // Add to beginning and keep only last 10
      const updated = [nodeInfo, ...filtered].slice(0, 10);
      
      // Save to cookies
      setCookie('recentNodes', JSON.stringify(updated));
      
      return updated;
    });
  };

  const handleNodeClick = (nodeType) => {
    addToRecent(nodeType);
    onNodeSelect(nodeType, x, y);
    if (onClose) onClose(); // Close the menu after selection
  };

  // Organize nodes by category
  const categorizeNodes = () => {
    const categories = {
      required: {},
      basic: {},
      math: {},
      logic: {},
      logs: {},
      debug: {},
      custom: {}
    };

    Object.entries(nodeLibrary).forEach(([type, name]) => {
      if (type === 'basic/main' || type === 'basic/end') {
        categories.required[type] = name;
      } else if (type.startsWith('basic/')) {
        categories.basic[type] = name;
      } else if (type.startsWith('math/')) {
        categories.math[type] = name;
      } else if (type.startsWith('logic/')) {
        categories.logic[type] = name;
      } else if (type.startsWith('logs/')) {
        categories.logs[type] = name;
      } else if (type.startsWith('debug/')) {
        categories.debug[type] = name;
      } else {
        categories.custom[type] = name;
      }
    });

    return categories;
  };

  const categories = categorizeNodes();
  
  // Early return after all hooks are defined
  if (!visible) return null;
  
  // Calculate menu position to prevent going off-screen
  const getMenuPosition = () => {
    const menuWidth = 380;
    const menuHeight = 450; // Approximate height
    const padding = 10;
    
    let left = x;
    let top = y;
    
    // Adjust if menu would go off right edge
    if (left + menuWidth > window.innerWidth) {
      left = window.innerWidth - menuWidth - padding;
    }
    
    // Adjust if menu would go off bottom edge
    if (top + menuHeight > window.innerHeight) {
      top = window.innerHeight - menuHeight - padding;
    }
    
    // Ensure menu doesn't go off left or top edges
    if (left < padding) left = padding;
    if (top < padding) top = padding;
    
    return { left, top };
  };
  
  const menuPosition = getMenuPosition();
  
  // Get tab content based on active tab
  const getTabContent = () => {
    switch (activeTab) {
      case 'search':
        return searchResults.length > 0 ? (
          <div className="node-list">
            {searchResults.map((result, index) => (
              <div 
                key={`${result.type}-${index}`} 
                className="node-item search-result" 
                onClick={() => handleNodeClick(result.type)}
              >
                <span className="node-icon">🔍</span>
                <span className="node-name">{result.name}</span>
                <span className="node-type">{result.type}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-message">
            <span>No results found</span>
            <small>Try a different search term</small>
          </div>
        );

      case 'required':
        return (
          <div className="node-list">
            {Object.entries(categories.required).map(([type, name]) => (
              <div key={type} className="node-item required-node" onClick={() => handleNodeClick(type)}>
                <span className="node-icon">⭐</span>
                <span className="node-name">{name}</span>
                <span className="node-type">{type}</span>
              </div>
            ))}
          </div>
        );

      case 'recent':
        return recentNodes.length > 0 ? (
          <div className="node-list">
            {recentNodes.map((node, index) => (
              <div 
                key={`${node.type}-${index}`} 
                className="node-item recent-node" 
                onClick={() => handleNodeClick(node.type)}
              >
                <span className="node-icon">🕒</span>
                <span className="node-name">{node.name}</span>
                <span className="node-type">{node.type}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-message">
            <span>No recent nodes</span>
            <small>Recently used nodes will appear here</small>
          </div>
        );
        
      case 'basic':
        return (
          <div className="node-list">
            {Object.entries(categories.basic).map(([type, name]) => (
              <div key={type} className="node-item basic-node" onClick={() => handleNodeClick(type)}>
                <span className="node-icon">📦</span>
                <span className="node-name">{name}</span>
                <span className="node-type">{type}</span>
              </div>
            ))}
          </div>
        );
        
      case 'math':
        return (
          <div className="node-list">
            {Object.entries(categories.math).map(([type, name]) => (
              <div key={type} className="node-item math-node" onClick={() => handleNodeClick(type)}>
                <span className="node-icon">🔢</span>
                <span className="node-name">{name}</span>
                <span className="node-type">{type}</span>
              </div>
            ))}
          </div>
        );
        
      case 'logic':
        return (
          <div className="node-list">
            {Object.entries(categories.logic).map(([type, name]) => (
              <div key={type} className="node-item logic-node" onClick={() => handleNodeClick(type)}>
                <span className="node-icon">⚡</span>
                <span className="node-name">{name}</span>
                <span className="node-type">{type}</span>
              </div>
            ))}
          </div>
        );
        
      case 'logs':
        return (
          <div className="empty-message">
            <span>No log nodes</span>
            <small>Logging nodes will appear here</small>
          </div>
        );
        
      case 'debug':
        return (
          <div className="empty-message">
            <span>No debug nodes</span>
            <small>Debug nodes will appear here</small>
          </div>
        );

      case 'custom':
        return Object.keys(categories.custom).length > 0 ? (
          <div className="node-list">
            {Object.entries(categories.custom).map(([type, name]) => (
              <div key={type} className="node-item custom-node" onClick={() => handleNodeClick(type)}>
                <span className="node-icon">🔧</span>
                <span className="node-name">{name}</span>
                <span className="node-type">{type}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-message">
            <span>No custom nodes</span>
            <small>Custom nodes will appear here</small>
          </div>
        );
        
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <>
      <div className="node-context-overlay" onClick={onClose} />
      <div 
        className="node-context-menu enhanced"
        style={{ 
          left: `${menuPosition.left}px`,
          top: `${menuPosition.top}px`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="menu-header">
          <h3>Add Node</h3>
          <div className="search-container">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search nodes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults.length > 0) {
                  handleNodeClick(searchResults[0].type);
                }
              }}
            />
          </div>
        </div>
        
        <div className="menu-tabs">
          <button 
            className={`tab-button ${activeTab === 'required' ? 'active' : ''}`}
            onClick={() => setActiveTab('required')}
            title="Required nodes"
          >
            <span className="tab-icon">⭐</span>
            Required
            <span className="tab-count">{Object.keys(categories.required).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'recent' ? 'active' : ''}`}
            onClick={() => setActiveTab('recent')}
            title="Recently used nodes"
          >
            <span className="tab-icon">🕒</span>
            Recent
            {recentNodes.length > 0 && <span className="tab-count">{recentNodes.length}</span>}
          </button>
          <button 
            className={`tab-button ${activeTab === 'basic' ? 'active' : ''}`}
            onClick={() => setActiveTab('basic')}
            title="Basic nodes"
          >
            <span className="tab-icon">📦</span>
            Basic
            <span className="tab-count">{Object.keys(categories.basic).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'math' ? 'active' : ''}`}
            onClick={() => setActiveTab('math')}
            title="Math nodes"
          >
            <span className="tab-icon">🔢</span>
            Math
            <span className="tab-count">{Object.keys(categories.math).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'logic' ? 'active' : ''}`}
            onClick={() => setActiveTab('logic')}
            title="Logic nodes"
          >
            <span className="tab-icon">⚡</span>
            Logic
            <span className="tab-count">{Object.keys(categories.logic).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
            title="Logging nodes"
          >
            <span className="tab-icon">📝</span>
            Logs
            <span className="tab-count">{Object.keys(categories.logs).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'debug' ? 'active' : ''}`}
            onClick={() => setActiveTab('debug')}
            title="Debug nodes"
          >
            <span className="tab-icon">🐛</span>
            Debug
            <span className="tab-count">{Object.keys(categories.debug).length}</span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'custom' ? 'active' : ''}`}
            onClick={() => setActiveTab('custom')}
            title="Custom nodes"
          >
            <span className="tab-icon">🔧</span>
            Custom
            <span className="tab-count">{Object.keys(categories.custom).length}</span>
          </button>
        </div>

        <div className="menu-content">
          {getTabContent()}
        </div>
      </div>
    </>
  );
};

export default NodeContextMenu;