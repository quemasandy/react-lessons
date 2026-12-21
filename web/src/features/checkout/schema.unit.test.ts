import { it, expect } from 'vitest'
import { addressSchema, contactSchema } from './schema'
const address = {
  country: 'US',
  city: 'Portland',
  street: '123 Sample St',
  province: '',
  postal: '',
}
it('requires region and ZIP for US addresses', () => {
  const result = addressSchema.safeParse(address)
  expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['province', 'postal'])
  expect(addressSchema.safeParse({ ...address, province: 'OR', postal: '97205' }).success).toBe(
    true,
  )
})
it('accepts addresses without a postal code where supported', () => {
  expect(addressSchema.safeParse({ ...address, country: 'Hong Kong' }).success).toBe(true)
  expect(
    addressSchema.safeParse({ ...address, country: 'Canada', postal: 'V5K 0A1' }).success,
  ).toBe(false)
})
it('rejects invalid names and malformed email', () => {
  expect(contactSchema.safeParse({ name: '  ', email: 'wrong' }).error?.issues).toHaveLength(2)
})
