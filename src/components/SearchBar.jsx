function SearchBar({ search, onSearch, placeholder }) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={search}
      onChange={(event) => onSearch(event.target.value)}
    />
  );
}

export default SearchBar;
