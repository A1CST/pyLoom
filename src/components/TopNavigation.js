import React from 'react';

const TopNavigation = () => {
  return (
    <nav className="top-nav">
      <ul className="nav-menu">
        <li className="nav-item">
          <button className="nav-button">File</button>
        </li>
        <li className="nav-item">
          <button className="nav-button">Options</button>
        </li>
        <li className="nav-item">
          <button className="nav-button">API Documentation</button>
        </li>
      </ul>
    </nav>
  );
};

export default TopNavigation;