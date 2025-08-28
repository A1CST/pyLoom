import React, { useState } from 'react';

const NodeOptionsMenu = ({ visible, x, y, node, onClose, onAction }) => {
  const [renameMode, setRenameMode] = useState(false);
  const [newName, setNewName] = useState('');

  if (!visible || !node) return null;

  const handleRename = () => {
    setNewName(node.title || '');
    setRenameMode(true);
  };

  const confirmRename = () => {
    if (newName.trim() && newName !== node.title) {
      onAction('rename', newName.trim());
    }
    setRenameMode(false);
    onClose();
  };

  const cancelRename = () => {
    setRenameMode(false);
    setNewName('');
  };

  const handleAction = (action) => {
    onAction(action);
    onClose();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      confirmRename();
    } else if (e.key === 'Escape') {
      cancelRename();
    }
  };

  return (
    <>
      <div className="node-options-overlay" onClick={onClose} />
      <div 
        className="node-options-menu" 
        style={{ 
          left: `${x}px`,
          top: `${y}px`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {renameMode ? (
          <div className="rename-input-container">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={handleKeyPress}
              className="rename-input"
              autoFocus
              placeholder="Node name..."
            />
            <div className="rename-buttons">
              <button className="rename-btn confirm" onClick={confirmRename}>✓</button>
              <button className="rename-btn cancel" onClick={cancelRename}>✕</button>
            </div>
          </div>
        ) : (
          <ul className="node-options-list">
            <li className="node-option-item" onClick={handleRename}>
              <span className="option-icon">📝</span>
              <span>Rename</span>
            </li>
            <li className="node-option-item" onClick={() => handleAction('select')}>
              <span className="option-icon">👆</span>
              <span>Select</span>
            </li>
            <li className="node-option-item delete" onClick={() => handleAction('delete')}>
              <span className="option-icon">🗑️</span>
              <span>Delete</span>
            </li>
            <li className="node-option-item" onClick={() => handleAction('disable')}>
              <span className="option-icon">🚫</span>
              <span>{node.mode === 4 ? 'Enable' : 'Disable'}</span>
            </li>
            <li className="node-option-item" onClick={() => handleAction('bypass')}>
              <span className="option-icon">⏭️</span>
              <span>{node.mode === 3 ? 'Un-bypass' : 'Bypass'}</span>
            </li>
          </ul>
        )}
      </div>
    </>
  );
};

export default NodeOptionsMenu;