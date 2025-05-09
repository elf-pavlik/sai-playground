import { QueryEngine } from "@comunica/query-sparql-rdfjs";
import { JsonLdParser } from "jsonld-streaming-parser"
import { Store } from "n3"
import { promisifyEventEmitter } from 'event-emitter-promisify'
import { data, context, interop, agents } from './data/index'

const ns = {
  [interop.DataGrant]: `${context.interop}${interop.DataGrant}`,
  [interop.dataOwner]: `${context.interop}${interop.dataOwner}`,
}

const queryDataGrants = `
  CONSTRUCT WHERE {?s ?p <${ns.DataGrant}> }
`
const queryAliceDataOwner = `
  CONSTRUCT WHERE {?s <${ns.dataOwner}> <${agents.alice.id}> }
`

export async function testQuery() {
  const store = new Store();
  const parser = new JsonLdParser();
  parser.write(JSON.stringify(data));
  parser.end();
  await promisifyEventEmitter(store.import(parser));
  const engine = new QueryEngine()
  const result = await engine.queryQuads(queryAliceDataOwner, { sources: [store] })
  console.log('SPARQL', await result.toArray())
}

