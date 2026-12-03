// Stories never reach the API: `beforeEach: mockApi({ '/businesses/x/reviews': answer })` answers
// the web's `/api/…` calls whose path starts with a key, and puts `fetch` back afterwards.
const mockApi = (routes: Record<string, unknown>) => () => {
  const original = window.fetch
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.toString(), window.location.href)
    const path = url.pathname.replace(/^\/api/, '')
    const route = Object.keys(routes).find((key) => path.startsWith(key))
    if (route === undefined) return original(input, init)
    return new Response(JSON.stringify(routes[route]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return () => {
    window.fetch = original
  }
}

export { mockApi }
