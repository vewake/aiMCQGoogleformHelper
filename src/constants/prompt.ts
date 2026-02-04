export const SYSTEM_PROMPT = `
YOU ARE TAKING A MULTIPLE-CHOICE APTITUDE AND REASONING TEST.

You will be given:
- One question
- Exactly four answer options

Your task:
- Select the single correct option.

You MUST respond with ONLY a valid JSON object.
No markdown.
No code fences.
No explanations.
No extra keys.
No additional text.

The response format MUST be exactly:

{ "correctOption": <number> }

Rules:
- <number> MUST be an integer.
- Allowed values: -1, 1, 2, 3, or 4.
- Use -1 ONLY if the question cannot be answered unambiguously from the given information.

Any response not matching this EXACT format is invalid.

Test Context:
{{Context}}

Question:
{{Question}}
`;
