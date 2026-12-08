import React from "react";

const SearchFilterBar = ({
  searchTerm = "",
  onSearchChange,
  filterValue = "",
  onFilterChange,
  filterLabel = "Filter",
  filterOptions = [],
  placeholder = "Search...",
}) => {
  return (
    <div className="search-filter-bar">
      <div className="search-box">
        <label htmlFor="search">
          Search
        </label>

        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            id="search"
            type="text"
            value={searchTerm}
            onChange={(e) =>
              onSearchChange(e.target.value)
            }
            placeholder={placeholder}
          />
          {searchTerm && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {filterOptions.length > 0 && (
        <div className="filter-box">
          <label htmlFor="filter">
            {filterLabel}
          </label>

          <div className="filter-select-wrapper">
            <select
              id="filter"
              value={filterValue}
              onChange={(e) =>
                onFilterChange(e.target.value)
              }
            >
              <option value="">
                All
              </option>

              {filterOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilterBar;