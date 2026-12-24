// Entry for the `aitoolverse-mcp` Worker (mcp/wrangler.jsonc). Only the handler is exported here: the Workers
// runtime treats every export of the entry module as an entrypoint. The logic lives in mcp/server.ts.
import { connector } from './server.ts';

export default connector;
