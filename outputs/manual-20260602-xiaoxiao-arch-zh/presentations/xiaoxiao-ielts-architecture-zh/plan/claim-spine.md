# Claim Spine

1. Xiaoxiao IELTS is a full product surface, not only a Vue scaffold.
2. The runtime architecture is browser -> Vue shell -> Pinia -> services -> Supabase/functions -> providers.
3. AI scoring is protected by signed auth, server-side quota claiming, calibration, and request logs.
4. mockExam coordinates the four skill stores and persists interrupted exam state.
5. Supabase owns identity, RLS-protected private data, RPC-gated sensitive writes, and Edge Function provider calls.
