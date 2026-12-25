// Funciones para dibujar y consultar el DOM como lo haría una persona.
import { render, screen } from '@testing-library/react'
// API de pruebas de Vitest.
import { describe, expect, it } from 'vitest'
// Tipo del resumen.
import type { KpiSummary } from '../types'
// Componente que se prueba.
import { KpiCard } from './KpiCard'

// Resumen de ejemplo del churn.
const churn: KpiSummary = { id: 'churn', value: 0.022, previous: 0.026, status: 'en-meta', series: [{ month: '2026-10', value: 0.024 }, { month: '2026-11', value: 0.02 }] }

// Pruebas de la tarjeta.
describe('KpiCard', () => {
  // Contenido básico.
  it('muestra el valor, el cambio y la situación', () => {
    // Dibuja la tarjeta.
    render(<KpiCard summary={churn} comparisonLabel="6 meses anteriores" market="TODOS" />)
    // La tarjeta se nombra con el KPI.
    const card = screen.getByRole('article', { name: 'Churn mensual de clientes' })
    // Valor con un decimal.
    expect(card).toHaveTextContent(/2,2\s?%/)
    // Cambio en puntos porcentuales.
    expect(card).toHaveTextContent('−0,4 pp vs. 6 meses anteriores')
    // Situación con texto, no solo color.
    expect(card).toHaveTextContent('En meta')
    // Tendencia descrita para lectores de pantalla.
    expect(screen.getByRole('img', { name: /Tendencia de Churn mensual de clientes/ })).toBeInTheDocument()
  // Cierre de la prueba.
  })

  // Sin período anterior.
  it('explica cuándo no hay comparación', () => {
    // Mismo resumen sin valor anterior.
    render(<KpiCard summary={{ ...churn, previous: null }} comparisonLabel="24 meses anteriores" market="TODOS" />)
    // Mensaje claro.
    expect(screen.getByText('Sin período anterior comparable')).toBeInTheDocument()
  // Cierre de la prueba.
  })

  // KPI de toda la empresa con un mercado elegido.
  it('avisa cuando el KPI no depende del mercado', () => {
    // Caja con filtro de Ecuador.
    render(<KpiCard summary={{ id: 'cash', value: 2_500_000, previous: null, status: 'sin-meta', series: [] }} comparisonLabel="6 meses anteriores" market="EC" />)
    // Aviso de alcance.
    expect(screen.getByText('Toda la empresa')).toBeInTheDocument()
  // Cierre de la prueba.
  })
// Cierre del grupo.
})
