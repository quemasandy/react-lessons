import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Issue } from '@/components/ui/feedback'
import { productSchema, type Product, bags, regions, roasts } from '../product/model'

type EditorProps = { product?: Product; remove?: boolean; onClose: () => void }
export function ProductEditor({ product, remove, onClose }: EditorProps) {
  const [validation, setValidation] = useState('')
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: (value: Product) =>
      api('products/' + value.id, remove ? 'DELETE' : 'PUT', remove ? undefined : value),
    onSuccess: async () => {
      await Promise.all(
        ['products', 'catalog'].map((key) => client.invalidateQueries({ queryKey: [key] })),
      )
      onClose()
    },
  })
  const title = remove ? 'Delete coffee' : product ? 'Edit coffee' : 'New coffee'
  return (
    <Dialog title={title} onClose={onClose} className="editor">
      {remove && product ? (
        <div className="stack">
          <p>Delete {product.name} from this demo? Past orders will keep their original details.</p>
          <Button disabled={save.isPending} onClick={() => save.mutate(product)}>
            Confirm deletion
          </Button>
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            const values = Object.fromEntries(new FormData(e.currentTarget))
            const parsed = productSchema.safeParse({
              ...values,
              id: product?.id ?? crypto.randomUUID(),
              notes: String(values.notes)
                .split(',')
                .map((note) => note.trim()),
              price: Math.round(Number(values.price) * 100),
              altitude: Number(values.altitude),
              stock: Number(values.stock),
            })
            if (!parsed.success) {
              setValidation(
                parsed.error.issues
                  .map((issue) => issue.path.join(' ') + ' — ' + issue.message)
                  .join('. '),
              )
              return
            }
            setValidation('')
            save.mutate(parsed.data)
          }}
        >
          <div className="field-grid">
            <label>
              Name
              <Input name="name" required defaultValue={product?.name} />
            </label>
            <label>
              Farm
              <Input name="farm" required defaultValue={product?.farm} />
            </label>
            <label>
              Region
              <select name="region" defaultValue={product?.region}>
                {regions.map((region) => (
                  <option key={region}>{region}</option>
                ))}
              </select>
            </label>
            <label>
              Altitude (m)
              <Input
                name="altitude"
                type="number"
                min={50}
                max={3000}
                required
                defaultValue={product?.altitude}
              />
            </label>
            <label>
              Variety
              <Input name="variety" required defaultValue={product?.variety} />
            </label>
            <label>
              Process
              <Input name="process" required defaultValue={product?.process} />
            </label>
            <label>
              Roast
              <select name="roast" defaultValue={product?.roast}>
                {roasts.map((roast) => (
                  <option key={roast}>{roast}</option>
                ))}
              </select>
            </label>
            <label>
              Bag color
              <select name="bag" defaultValue={product?.bag}>
                {bags.map((bag) => (
                  <option key={bag}>{bag}</option>
                ))}
              </select>
            </label>
            <label>
              Price (USD)
              <Input
                name="price"
                type="number"
                step="0.01"
                min="1"
                max={500}
                required
                defaultValue={product ? product.price / 100 : undefined}
              />
            </label>
            <label>
              Stock (250 g units)
              <Input
                name="stock"
                type="number"
                min={0}
                max={10000}
                required
                defaultValue={product?.stock}
              />
            </label>
          </div>
          <label>
            Flavor notes (comma separated)
            <Input name="notes" required defaultValue={product?.notes.join(', ')} />
          </label>
          {validation && (
            <p className="issue" role="alert">
              {validation}
            </p>
          )}
          <Button type="submit" disabled={save.isPending}>
            Save coffee
          </Button>
        </form>
      )}
      <Issue error={save.error} />
    </Dialog>
  )
}
