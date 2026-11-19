import React from 'react';

export function Toast({ text, show }) {
  return (
    <div className={`toast ${show ? 'show' : ''}`} id="toast">
      {text}
    </div>
  );
}
