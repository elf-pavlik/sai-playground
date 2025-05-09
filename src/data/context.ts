import { interop } from "./interop"

export const context = {
  id: '@id',
  type: '@type',
  interop: 'http://www.w3.org/ns/solid/interop#',
  '@vocab': 'interop',
  schema: 'https://schema.org',
  xsd: 'http://www.w3.org/2001/XMLSchema#',
  ex: 'http://ns.example/#',
  agents: {
    '@id': 'ex:agents',
    '@container': '@index',
  },
  storage: {
    '@id': 'ex:storage',
    '@container': '@index',
  },
  name: {
    '@id': 'schema:name',
    '@type': 'xsd:string',
  },
  icon: {
    '@id': 'schema:icon',
    '@type': 'xsd:string',
  },
  [interop.AllFromRegistry]: {
    '@type': '@id',
  },
  [interop.SelectedFromRegistry]: {
    '@type': '@id',
  },
  [interop.dataOwner]: {
    '@type': '@id',
  },
  [interop.grantee]: {
    '@type': '@id',
  },
  [interop.scopeOfGrant]: {
    '@type': '@id',
  },
  [interop.registry]: {
    '@type': '@id',
  },
  [interop.registeredShapeTree]: {
    '@type': '@id',
  },
  [interop.hasDataRegistration]: {
    '@type': '@id',
  },
  [interop.accessMode]: {
    '@type': '@id',
    '@container': '@set',
  },
}

