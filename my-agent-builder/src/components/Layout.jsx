import React from 'react';
import NodePalette from './NodePalette';
import SettingsPanel from './SettingsPanel';
import Canvas from './Canvas';
import '../styles/Layout.css';

function Layout() {
  return (
    <div className="layout">
      <NodePalette />
      <div className="canvas-container">
        <Canvas />
      </div>
      <SettingsPanel />
    </div>
  );
}

export default Layout;
