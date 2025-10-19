import React from 'react';

export default function CategoryTab({ categories, active, onChange }) {
  return (
    <nav className="category-tab">
      {categories.map(cat => (
        <button
          key={cat}
          className={`tab-btn ${cat === active ? 'active' : ''}`}
          onClick={() => onChange(cat)}
        >
          {cat}
        </button>
      ))}
    </nav>
  );
}