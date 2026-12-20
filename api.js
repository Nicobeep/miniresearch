// The Python edition keeps provider credentials and rate limits on the server.
export async function api(action, params = {}, signal) {
  const post = action === 'suggest'
  let response
  try {
    response = await fetch('api/' + action + (post ? '' : '?' + new URLSearchParams(params)), {
      signal, method: post ? 'POST' : 'GET',
      headers: post ? {'Content-Type': 'application/json'} : {},
      body: post ? JSON.stringify(params) : undefined
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Could not reach MiniResearch. Start python server.py and open its local address.')
  }
  const data = await response.json().catch(() => null)
  if (!data) throw new Error('The API did not respond. Open the address printed by python server.py.')
  if (!response.ok) throw new Error(data.error || 'Request failed (' + response.status + ').')
  return data
}
