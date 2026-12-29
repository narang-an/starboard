/**
 * Minimal stand-in for the Supabase client in component tests: every query
 * builder method chains, and awaiting the query resolves to empty data.
 */
function chain(): unknown {
  const result = Promise.resolve({ data: [], error: null });
  return new Proxy(
    {},
    {
      get: (_, prop) => {
        if (prop === 'then') return result.then.bind(result);
        return () => chain();
      },
    },
  );
}

export const mockSupabase = {
  from: () => chain(),
  rpc: () => chain(),
  auth: {
    signInWithPassword: async () => ({ data: {}, error: null }),
    signUp: async () => ({ data: {}, error: null }),
    signOut: async () => ({ error: null }),
  },
};
