import { context } from "./context"
import { grants } from "./grants"
import { agents } from "./agents"
import { apps } from "./apps"
export { context } from './context'
export { grants } from './grants'
export { agents } from './agents'
export { apps } from './apps'
export { interop } from './interop'

export const data = {
  '@context': context,
  '@graph': [
    { agents },
    { apps },
    ...grants,
  ]
}
