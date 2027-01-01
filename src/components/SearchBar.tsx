import type { ChangeEvent, SubmitEvent } from "react";
import { useState } from "react";

type SearchBarProps = {
  onSearch: (search: string) => void;
  placeholder: string;
};

function SearchBar({ onSearch, placeholder }: SearchBarProps) {
  const [inputValue, setInputValue] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(inputValue.trim());
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setInputValue(event.target.value);
  }

  function handleClear() {
    setInputValue("");
    onSearch("");
  }

  return (
    <form onSubmit={handleSubmit}>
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
