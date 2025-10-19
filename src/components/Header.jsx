import React from 'react';

export default function Header({ title, onSettings }) {
  return (
    <header className="app-header">
      <div className="header-left">{title}</div>
      <div className="header-right">
        <button className="icon-btn" onClick={onSettings} title="設定">
          <img src="/icons/gear.svg" alt="settings" style={{height:20}}/>
          <img src="/icons/hum.svg" alt="menu" style={{height:20, marginLeft: '10px'}}/>
        </button>
      </div>
    </header>
  );
}