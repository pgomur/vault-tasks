import { handleRequest } from './handle'
import type { WorkerRequest, WorkerResponse } from './protocol'

globalThis.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  void handleRequest(event.data, (response: WorkerResponse) => {
    globalThis.postMessage(response, { transfer: [] })
  })
})
