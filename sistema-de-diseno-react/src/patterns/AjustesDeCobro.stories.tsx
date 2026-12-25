// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Estado de React.
import { useState, type FormEvent } from 'react'
// Componentes del sistema desde el punto de entrada público, como los usaría una app.
import {
  // Botón.
  Button,
  // Insignia.
  Badge,
  // Casilla.
  Checkbox,
  // Diálogo.
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  // Campo compuesto.
  Field, FieldControl, FieldDescription, FieldError, FieldLabel,
  // Campo de texto.
  Input,
  // Selector.
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  // Pestañas.
  Tabs, TabsContent, TabsList, TabsTrigger,
  // Avisos.
  useToast,
// Cierre de la importación.
} from '../index'

// Pantalla completa hecha solo con piezas del sistema: es la prueba de que las piezas encajan.
function AjustesDeCobro() {
  // Correo de facturación.
  const [correo, setCorreo] = useState('')
  // Si ya se intentó enviar (no mostramos errores antes).
  const [enviado, setEnviado] = useState(false)
  // Avisos.
  const toast = useToast()
  // Validación del correo.
  const correoInvalido = enviado && !/^\S+@\S+\.\S+$/.test(correo)

  // Envío del formulario.
  function guardar(evento: FormEvent) {
    // Evita recargar la página.
    evento.preventDefault()
    // Marca el intento.
    setEnviado(true)
    // Si es válido, confirma con un aviso.
    if (/^\S+@\S+\.\S+$/.test(correo)) toast({ tone: 'success', title: 'Ajustes guardados' })
  // Cierre de guardar.
  }

  // Pantalla.
  return (
    // Tarjeta principal.
    <section className="mx-auto grid max-w-xl gap-6 rounded-surface border border-border bg-surface p-6 shadow-raised">
      {/* Cabecera con título y estado. */}
      <header className="flex items-center justify-between">
        {/* Título de la sección. */}
        <h2 className="text-lg font-semibold">Ajustes de cobro</h2>
        {/* Estado de la cuenta. */}
        <Badge tone="success">Cuenta activa</Badge>
      {/* Cierre de la cabecera. */}
      </header>
      {/* Pestañas. */}
      <Tabs defaultValue="datos">
        {/* Lista. */}
        <TabsList aria-label="Secciones de ajustes">
          {/* Pestaña. */}
          <TabsTrigger value="datos">Datos</TabsTrigger>
          {/* Pestaña. */}
          <TabsTrigger value="peligro">Zona de peligro</TabsTrigger>
        {/* Cierre de la lista. */}
        </TabsList>
        {/* Formulario de datos. */}
        <TabsContent value="datos">
          {/* noValidate: la validación la hace el sistema para mostrar mensajes accesibles. */}
          <form noValidate onSubmit={guardar} className="grid gap-4">
            {/* Correo. */}
            <Field invalid={correoInvalido}>
              {/* Etiqueta. */}
              <FieldLabel>Correo de facturación</FieldLabel>
              {/* Control. */}
              <FieldControl><Input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} /></FieldControl>
              {/* Ayuda o error. */}
              {correoInvalido ? <FieldError>Revisa el correo: falta el dominio.</FieldError> : <FieldDescription>Llegarán aquí las facturas.</FieldDescription>}
            {/* Cierre del campo. */}
            </Field>
            {/* Moneda. */}
            <Field>
              {/* Etiqueta. */}
              <FieldLabel>Moneda</FieldLabel>
              {/* Selector. */}
              <Select defaultValue="usd">
                {/* Disparador como control del campo. */}
                <FieldControl><SelectTrigger><SelectValue /></SelectTrigger></FieldControl>
                {/* Opciones. */}
                <SelectContent>
                  {/* Dólar. */}
                  <SelectItem value="usd">Dólar estadounidense (USD)</SelectItem>
                  {/* Peso colombiano. */}
                  <SelectItem value="cop">Peso colombiano (COP)</SelectItem>
                  {/* Sol peruano. */}
                  <SelectItem value="pen">Sol peruano (PEN)</SelectItem>
                {/* Cierre de opciones. */}
                </SelectContent>
              {/* Cierre del selector. */}
              </Select>
            {/* Cierre del campo. */}
            </Field>
            {/* Preferencia. */}
            <div className="flex items-center gap-2">
              {/* Casilla. */}
              <Checkbox id="resumen" defaultChecked />
              {/* Etiqueta. */}
              <label htmlFor="resumen" className="text-sm">Enviarme un resumen semanal</label>
            {/* Cierre de la fila. */}
            </div>
            {/* Acciones. */}
            <div className="flex justify-end gap-2">
              {/* Secundaria. */}
              <Button variant="secondary" type="reset" onClick={() => { setCorreo(''); setEnviado(false) }}>Descartar</Button>
              {/* Principal: única por pantalla. */}
              <Button type="submit">Guardar</Button>
            {/* Cierre de acciones. */}
            </div>
          {/* Cierre del formulario. */}
          </form>
        {/* Cierre del panel. */}
        </TabsContent>
        {/* Zona de peligro. */}
        <TabsContent value="peligro" className="grid gap-3">
          {/* Explicación. */}
          <p className="text-sm text-fg-muted">Cerrar la cuenta cancela los cobros recurrentes.</p>
          {/* Confirmación en diálogo. */}
          <Dialog>
            {/* Disparador. */}
            <DialogTrigger asChild><Button variant="destructive" className="w-fit">Cerrar cuenta</Button></DialogTrigger>
            {/* Panel. */}
            <DialogContent>
              {/* Cabecera. */}
              <DialogHeader>
                {/* Título. */}
                <DialogTitle>¿Cerrar la cuenta?</DialogTitle>
                {/* Consecuencia. */}
                <DialogDescription>Dejarás de recibir pagos desde mañana.</DialogDescription>
              {/* Cierre de la cabecera. */}
              </DialogHeader>
              {/* Acciones. */}
              <DialogFooter>
                {/* Cancelar. */}
                <DialogClose asChild><Button variant="secondary">Cancelar</Button></DialogClose>
                {/* Confirmar. */}
                <DialogClose asChild><Button variant="destructive">Cerrar cuenta</Button></DialogClose>
              {/* Cierre de acciones. */}
              </DialogFooter>
            {/* Cierre del panel. */}
            </DialogContent>
          {/* Cierre del diálogo. */}
          </Dialog>
        {/* Cierre del panel. */}
        </TabsContent>
      {/* Cierre de las pestañas. */}
      </Tabs>
    {/* Cierre de la tarjeta. */}
    </section>
  // Cierre del return.
  )
// Cierre de AjustesDeCobro.
}

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Patrones/Ajustes de cobro',
  // Componente.
  component: AjustesDeCobro,
  // Sin autodocs: es una pantalla, no una pieza.
  tags: ['!autodocs'],
// Cierre de meta.
} satisfies Meta<typeof AjustesDeCobro>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Pantalla completa.
export const Pantalla: Story = {}
