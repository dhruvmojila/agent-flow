import React from 'react';
import NodePalette from './NodePalette';
import RightPanel from './RightPanel';
import Canvas from './Canvas';
import Toolbar from './Toolbar';
import ChatInterface from './ChatInterface';
import '../styles/Layout.css';
import '../styles/Toolbar.css';

function Layout() {
  return (
    <div className="layout-container">
      <Toolbar />
      <div className="layout">
        <NodePalette />
        <div className="canvas-container">
          <Canvas />
          <ChatInterface />
        </div>
        <RightPanel />
      </div>
    </div>
  );
}

export default Layout;
