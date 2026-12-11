# Chat Asisten Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native, chosen by the user).

**Goal:** Session-only chat with the student's agent about their own data. **Spec:** `docs/superpowers/specs/2026-12-11-chat-asisten-design.md`

## Global Constraints
- Read-only: chat never writes Firestore. Message at most 500 chars; at most 6 earlier turns and 3 tool calls per reply.
- Other tasks keep `FunctionCallingConfigMode.ANY`.

## Review Focus
1. Long sessions must not exceed the server's 13-turn cap (Task 1 check: 20-message history still sends ≤ 13 contents).
2. A reply with no text and no calls must surface an error, not an empty bubble (Task 1 check).
3. Tool loop must stop after 3 calls (Task 1 check).
4. Profile text stays labelled as preference (Task 1 check).
5. No key / 429 shows the error with the "Bawa ke AI-mu" fallback (browser check).

### Task 1: `chatAgent` + server task
- Files: `src/lib/agent/chat.ts` (new), `agentServer.ts`, `src/lib/agent/tools.ts` (`getActivePlan`), `src/lib/agent/runAgent.ts` (STEP_LABEL), `scripts/check-agent.ts`.
- Produces: `export interface ChatMsg { role: 'user' | 'model'; text: string }`,
  `chatAgent(o: { history: ChatMsg[]; message: string; tools: ToolImpl; profile?: string; call: (b: unknown) => Promise<any> }): Promise<string>`.
- [ ] Failing checks (above Review Focus 1-4, plus: text reply returned; one tool round then text).
- [ ] Implement; `npx tsx scripts/check-agent.ts && npm run lint` → `agent ok`.

### Task 2: Panel and reactions
- Files: `src/components/agent/AgentChat.tsx` (new), `useAsistenKarier.ts` (`ask(message)` + `chat` state), `AgentInboxTab.tsx`.
- [ ] Implement; lint; browser check as Rizky (no key → error + fallback button).
