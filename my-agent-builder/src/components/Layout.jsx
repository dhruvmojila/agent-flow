import React from 'react';
import NodePalette from './NodePalette';
import SettingsPanel from './SettingsPanel';
import Canvas from './Canvas';
import Toolbar from './Toolbar';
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
        </div>
        <SettingsPanel />
      </div>
    </div>
  );
}

export default Layout;
