import type { ChangeEvent } from "react";
import { useState } from "react";

type SearchBarProps = {
  onSearch: (search: string) => void;
  placeholder: string;
};

function SearchBar({ onSearch, placeholder }: SearchBarProps) {
  const [inputValue, setInputValue] = useState("");

  function handleClear() {
    setInputValue("");
    onSearch("");
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setInputValue(event.target.value);
  }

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
        onChange={handleChange}
      />

      <button type="button" onClick={handleClear} aria-label="Limpiar búsqueda">
        ×
      </button>

      <button type="submit">Buscar</button>
    </form>
  );
}

export default SearchBar;
