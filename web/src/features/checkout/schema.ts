import { z } from 'zod'
import { emailSchema, nameSchema } from '../auth/model'
import { lineSchema } from '../cart/pricing'

export const contactSchema = z.object({ name: nameSchema, email: emailSchema })
const required = z.string().trim().min(2, 'Enter at least two characters.').max(100)
export const addressSchema = z
  .object({
    street: required,
    city: required,
    country: required,
    province: z.string().trim().max(80),
    postal: z.string().trim().max(15),
  })
  .superRefine(({ country, province, postal }, ctx) => {
    const us = /^(usa?|united states( of america)?)$/i.test(country)
    const canada = /^(ca|canada)$/i.test(country)
    if ((us || canada) && !province)
      ctx.addIssue({ code: 'custom', message: 'Enter a state or province.', path: ['province'] })
    if (us && !/^\d{5}(-\d{4})?$/.test(postal))
      ctx.addIssue({ code: 'custom', message: 'Use a five-digit US ZIP code.', path: ['postal'] })
    if (!us && !/^(hong kong|hk|uae|united arab emirates)$/i.test(country) && postal.length < 3)
      ctx.addIssue({ code: 'custom', message: 'Enter a postal code.', path: ['postal'] })
  })
export const checkoutSchema = z.object({
  contact: contactSchema,
  address: addressSchema,
  shipping: z.enum(['Standard', 'Express']),
  payment: z.enum(['approved', 'declined']),
  lines: z.array(lineSchema).min(1),
  coupon: z.boolean(),
  expectedTotal: z.number().int().positive(),
})
export type Checkout = z.infer<typeof checkoutSchema>
