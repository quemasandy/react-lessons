type SearchBarProps = {
  search: string;
  onSearch: (search: string) => void;
  placeholder: string;
};

function SearchBar({ search, onSearch, placeholder }: SearchBarProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        console.log("Evento submit");
      }}
    >
      <input
        type="text"
        name="city"
        placeholder={placeholder}
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />

      <button type="submit">
        Buscar
      </button>
    </form>
  );
}

export default SearchBar;
