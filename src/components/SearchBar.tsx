import { useState } from "react";

type SearchBarProps = {
  onSearch: (search: string) => void;
  placeholder: string;
};

function SearchBar({ onSearch, placeholder }: SearchBarProps) {
  const [inputValue, setInputValue] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(inputValue.trim());
      }}
    >
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
      />

      <button type="submit">Buscar</button>
    </form>
  );
}

export default SearchBar;
