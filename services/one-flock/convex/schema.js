import {defineSchema,defineTable} from 'convex/server'
import {v} from 'convex/values'
export default defineSchema({
  rooms:defineTable({code:v.string(),counts:v.array(v.number()),version:v.number(),expires:v.number()})
    .index('code',['code']).index('expires',['expires'])
})
