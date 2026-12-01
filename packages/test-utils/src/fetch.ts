/** Record real Request objects while supplying deterministic responses at the external boundary. */
export function createFetchStub(handler: (request: Request) => Response | Promise<Response>) {
  const requests: Request[] = [];
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    requests.push(request);
    return handler(request);
  };
  return { fetch, requests };
}
