// Punto de entrada del frontend: monta React con Apollo, el router y el carrito.

// StrictMode avisa en desarrollo de usos peligrosos de React.
import { StrictMode } from 'react';
// createRoot monta la app en el div#root de index.html.
import { createRoot } from 'react-dom/client';
// Provider de Apollo: deja el cliente disponible para useQuery y useMutation.
import { ApolloProvider } from '@apollo/client/react';
// Router basado en la URL del navegador.
import { BrowserRouter } from 'react-router';
// Cliente de Apollo.
import { client } from './apollo/client';
// Carrito.
import { CartProvider } from './cart/CartContext';
// Rutas.
import App from './App';
// Estilos globales.
import './index.css';

// Montamos la aplicación.
createRoot(document.getElementById('root')!).render(
  // Modo estricto.
  <StrictMode>
    {/* Apollo en la raíz. */}
    <ApolloProvider client={client}>
      {/* Router. */}
      <BrowserRouter>
        {/* Carrito compartido. */}
        <CartProvider>
          {/* Rutas. */}
          <App />
        {/* Cierra <CartProvider>. */}
        </CartProvider>
      {/* Cierra <BrowserRouter>. */}
      </BrowserRouter>
    {/* Cierra <ApolloProvider>. */}
    </ApolloProvider>
  {/* Cierra <StrictMode>. */}
  </StrictMode>,
// Cierra el paréntesis.
);
