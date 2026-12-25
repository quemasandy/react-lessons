// Punto de entrada público de la librería: lo que no se exporta aquí es privado y puede cambiar sin aviso.
// Exportar con nombre (y no un objeto por defecto) permite que el bundler elimine lo que la app no usa (tree-shaking).

// Botón y su receta (la receta sirve para dar aspecto de botón a otros elementos).
export { Button, buttonVariants, type ButtonProps } from './components/Button/Button'
// Insignia de estado.
export { Badge, badgeVariants, type BadgeProps } from './components/Badge/Badge'
// Campo de texto.
export { Input } from './components/Input/Input'
// Campo compuesto: etiqueta, control, ayuda y error enlazados.
export { Field, FieldLabel, FieldControl, FieldDescription, FieldError } from './components/Field/Field'
// Casilla de verificación.
export { Checkbox } from './components/Checkbox/Checkbox'
// Selector.
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem } from './components/Select/Select'
// Diálogo modal.
export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from './components/Dialog/Dialog'
// Tabla.
export { Table, TableCaption, TableHeader, TableBody, TableRow, TableHead, TableCell } from './components/Table/Table'
// Pestañas.
export { Tabs, TabsList, TabsTrigger, TabsContent } from './components/Tabs/Tabs'
// Avisos flotantes.
export { ToastProvider, useToast, type ToastOpciones } from './components/Toast/Toast'
// Botón de dos estados.
export { ToggleButton } from './components/ToggleButton/ToggleButton'
// Utilidades para quien extiende el sistema.
export { cn } from './lib/cn'
// Hook para crear componentes controlables.
export { useControllableState } from './lib/useControllableState'
