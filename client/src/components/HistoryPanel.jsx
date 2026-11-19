import React from 'react';

export function HistoryPanel({ history, onSelectThumb }) {
  if (!history || history.length === 0) {
    return (
      <div className="panel" id="historyPanel" style={{ display: 'none' }}>
        <div className="panel-header">
          <span className="dot"></span>HISTORY
        </div>
        <div className="history-strip" id="historyStrip"></div>
      </div>
    );
  }

  return (
    <div className="panel" id="historyPanel" style={{ display: 'block' }}>
      <div className="panel-header">
        <span className="dot"></span>HISTORY
      </div>
      <div className="history-strip" id="historyStrip">
        {history.map((item) => (
          <img
            key={item.id}
            className="history-thumb"
            src={item.src}
            title={item.mode}
            alt={item.mode}
            onClick={() => onSelectThumb(item)}
          />
        ))}
      </div>
    </div>
  );
}
