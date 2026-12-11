# Chat Asisten — design (short)

## Intent
Students want to ask their agent small questions about their own data ("kompetensi terendahku?", "tugasku minggu ini?")
without leaving the dashboard. Deep or general questions go to "Bawa ke AI-mu".

## Goals / non-goals
- Goal: a chat panel in the Asisten Karier tab, answers grounded in the student's own data, short replies, avatar reacts.
- Non-goals: stored history, actions from chat (no edits, no plan creation), general-purpose chat.

## Approaches (decided with the user)
- History: **session only** (chosen) vs stored in Firestore (new collection and rules, minors' conversations kept).
- Power: **read-only answers** (chosen) vs chat that runs actions (a second path around the approval flow).

## Design
- Server task `chat`: the same read tools plus `getActivePlan`; function calling mode AUTO (other tasks keep ANY); the response
  also returns `text`. Instruction: answer only from the student's data in 2-4 short sentences, Indonesian, decline off-topic
  questions politely and suggest "Bawa ke AI-mu", never claim to have changed anything. Same auth and 30/10 min limit.
- Client `chatAgent({ history, message, tools, profile, call })` in `src/lib/agent/chat.ts`: sends the last 6 text turns plus the
  new message (message capped at 500 chars; profile labelled as preference), runs at most 3 tool calls, returns the reply text.
  Contents stay under the server's 13-turn cap.
- Panel `AgentChat`: suggestion chips, message list (student right, agent left with mini avatar), input with Enter to send,
  error line with the "Bawa ke AI-mu" fallback. Companion: `think` while waiting, `wave` + short bubble on reply.
