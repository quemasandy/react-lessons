function SearchBar({ search, onSearch }) {
  return (
    <input
      type="text"
      placeholder="Buscar por ciudad..."
      value={search}
      onChange={event => onSearch(event.target.value)}
    />
  );
}

export default SearchBar;