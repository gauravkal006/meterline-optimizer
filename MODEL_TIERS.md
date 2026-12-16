# MODEL TIERS

Tier 1 is strongest/most conservative, Tier 2 is mid-level with a quality/cost balance, and Tier 3 is the lowest-cost option for routine work. The placement is a starting judgment and is intentionally visible to the user.

## Classification / extraction
- Tier 1: GPT-4.1, Claude Opus 4, Gemini 2.5 Pro, Mistral Medium 3, DeepSeek-V3/R1, Llama 4 Maverick. Source: provider model documentation and public tool benchmarks; judgment: strict extraction with low tolerance for format drift belongs here.
- Tier 2: GPT-4.1 mini, Claude Sonnet 4, Gemini 2.5 Flash, Mistral Small 3.1, DeepSeek Chat, Llama 3.3 70B. Source: provider model pages; judgment: good fit for well-specified structured outputs.
- Tier 3: GPT-4.1 nano, Claude 3.5 Haiku, Gemini 2.5 Flash-Lite, Ministral 3B, DeepSeek-V2-Lite, Llama 3.1 8B. Judgment: suitable only for stable schemas and simple labels.

## Chat
Tier 1 models are placed for frontier behavior and long-context reliability. Tier 2 models are balanced assistants; Tier 3 models are suitable for short, constrained prompts. Public evidence: https://openrouter.ai/rankings and provider model documentation.

## Summarisation
Tier 1 for long documents and inconsistent source quality, Tier 2 for standard recaps, Tier 3 for templated summaries. Public evidence: provider model cards and public summarisation leaderboards such as https://huggingface.co/spaces/lmsys/chatbot-arena-leaderboard.

## Code generation
Tier 1 for complex multi-file implementation and agentic debugging; Tier 2 for ordinary functions and refactors; Tier 3 for completion and repetitive snippets. Public evidence: https://swe-bench.com/ and provider benchmark pages.

## RAG / Q&A
Tier 1 for ambiguous retrieval and difficult synthesis, Tier 2 for grounded answers with controlled context, Tier 3 for short factual answers from clean passages. Public evidence: provider model documentation and public RAG evaluations such as the NIAH benchmark cited by model cards.

## Agentic / multi-step
Tier 1 is reserved for tool planning and fragile long-horizon work, Tier 2 for bounded workflows, Tier 3 for deterministic substeps. Public evidence: https://oai.azure.com/blog and provider agent benchmark documentation.
