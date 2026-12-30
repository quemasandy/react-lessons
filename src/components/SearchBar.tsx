type SearchBarProps = {
  search: string;
  onSearch: (search: string) => void;
  placeholder: string;
};

function SearchBar({ search, onSearch, placeholder }: SearchBarProps) {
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
