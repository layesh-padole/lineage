import React from 'react';

const SearchBar = ({ searchTerm, onSearchChange, onClear }) => {
  return (
    <div className="search-container">
      <span className="search-icon">🔍</span>
      <input
        type="text"
        placeholder="Search nodes..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="search-input"
      />
      {searchTerm && (
        <button onClick={onClear} className="clear-button">
          ×
        </button>
      )}
    </div>
  );
};

export default SearchBar;