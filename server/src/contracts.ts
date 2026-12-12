// Privileged-capability contracts (standalone replacements for the Muse
// platform handlers). Implemented in server/src/speech.ts.
export const contracts = {
  transcribeAudio: { name: "transcribeAudio" },
  synthesizeSpeech: { name: "synthesizeSpeech" },
} as const;
