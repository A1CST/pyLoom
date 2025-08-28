import React from 'react';

const MessageBox = ({ title, message, type, onClose }) => {
  return (
    <>
      <div className="message-overlay" onClick={onClose} />
      <div className={`message-box ${type}`}>
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onClose}>OK</button>
      </div>
    </>
  );
};

export default MessageBox;