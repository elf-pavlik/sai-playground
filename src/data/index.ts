import { context } from "./context"
import { grants } from "./grants"

export const data = {
  '@context': context,
  '@graph': [
    ...grants,
  ]
}
