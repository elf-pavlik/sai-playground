import { QueryEngine } from "@comunica/query-sparql-rdfjs";
import { JsonLdParser } from "jsonld-streaming-parser"
import { Store } from "n3"
import { promisifyEventEmitter } from 'event-emitter-promisify'
import { data } from './data/index'

const prefix = {
  interop: 'http://www.w3.org/ns/solid/interop#',
}
const interop = {
  DataGrant: `${prefix.interop}DataGrant`,
}

export async function testQuery() {
  const store = new Store();
  const parser = new JsonLdParser();
  parser.write(JSON.stringify(data));
  parser.end();
  await promisifyEventEmitter(store.import(parser));
  const engine = new QueryEngine()
  const query = `
    CONSTRUCT WHERE {?s ?p <${interop.DataGrant}> }
  `
  const result = await engine.queryQuads(query, { sources: [store] })
  console.log(await result.toArray())
}

