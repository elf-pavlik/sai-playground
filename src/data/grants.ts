import { interop } from './interop'
import { agents } from './agents'

export const grants = [
  {
    id: 'https://auth.alice.example/abc',
    type: interop.DataGrant,
    [interop.dataOwner]: agents.alice.id,
    [interop.grantee]: agents.bob.id,
    [interop.registry]: agents.alice.storage.home.id,
    [interop.hasDataRegistration]: agents.alice.storage.home.registration.calendar.id,
    [interop.scopeOfGrant]: interop.AllFromRegistry,
  },
  {
    id: 'https://auth.alice.example/def',
    type: interop.DataGrant,
    [interop.dataOwner]: agents.alice.id,
    [interop.grantee]: agents.bob.id,
    [interop.registry]: agents.alice.storage.work.id,
    [interop.hasDataRegistration]: agents.alice.storage.work.registration.calendar.id,
    [interop.scopeOfGrant]: interop.SelectedFromRegistry,
    [interop.hasDataInstance]: [agents.alice.storage.work.registration.calendar.instances[1]],
  },
]
