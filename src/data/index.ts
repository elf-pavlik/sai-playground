import { context } from "./context"
import { grants } from "./grants"
import { agents } from "./agents"
export { context } from './context'
export { grants } from './grants'
export { agents } from './agents'
export { interop } from './interop'

export const data = {
  '@context': context,
  '@graph': [
    { agents },
    ...grants,
  ]
}
