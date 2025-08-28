import React from 'react';
import LeftPanel from './LeftPanel';
import CanvasContainer from './CanvasContainer';
import RightPanel from './RightPanel';

const MainEditor = ({ showMessage }) => {
  return (
    <>
      <LeftPanel />
      <CanvasContainer showMessage={showMessage} />
      <RightPanel />
    </>
  );
};

export default MainEditor;