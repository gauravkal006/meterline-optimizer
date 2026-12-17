# CUSTOMER CONVERSATIONS

**Submission status: blocked until three real completed interviews are recorded.**

The outreach messages pasted during this project are valid first contacts, but they are not customer conversations and contain no evidence of a person's role, spend, quotes, or opinions. They must not be presented as interviews.

This document also includes sample product-validation scenarios below. Those scenarios are invented test data, not real people or real conversations. They are useful for testing the app and may be used in screenshots or demos, but they must not appear in the final submission as CUSTOMER CONVERSATIONS evidence.

For the final submission, replace this sample section with one 150–300-word entry for each real 10–15-minute conversation with a person who personally approves or pays for LLM API usage.

Required evidence for each:
- Name or initials
- Role
- Company stage
- Approximate monthly LLM spend
- At least three direct quotes
- The most surprising thing
- The product change caused by the conversation

## Suggested interview script

“How much do you spend on LLM APIs in a typical month, and how do you discover the bill?” “Which model is used for each workload?” “What happens today when the invoice rises?” “Do you use caching or batch APIs?” “What would make a cost report trustworthy enough to act on?” “Would you save or share a public report, and under what circumstances?”

## Real conversation 1 — Vijay

**Role:** Software Engineer  
**Company:** Citi India  
**Company stage:** Established enterprise  
**Approximate monthly LLM spend:** Not disclosed; the person does not directly manage consolidated API billing  
**Interview date:** 2026-12-17  
**Format:** Chat interview

Vijay described an enterprise environment where reliable, secure, and scalable software is more important than only finding the lowest price. He said the exact APIs and expenditure depend on the project, and that he does not directly control API billing. Model choice therefore depends on task complexity: stronger models suit chat, reasoning, and coding, while smaller models can handle classification, summarisation, and simple repetitive work. He said he checks billing dashboards, monthly reports, token usage, and historical spending, but it is difficult to see model-wise cost and identify unusual increases.

His most useful direct comments were: “Smaller models can be effective for classification, summarisation, and simpler repetitive tasks.” He also said, “Using smaller models for straightforward tasks, implementing prompt caching for repeated inputs, and applying intelligent model routing can significantly improve cost efficiency,” while warning that these changes must preserve accuracy and reliability. He added, “I would trust a recommendation if it is backed by actual usage data, transparent calculations, and practical evidence.”

The most surprising insight was that enterprise billing access and consolidated model usage may be owned outside the individual engineer's workflow. It means the tool should explain assumptions and provide a report that a technical owner can share upstream. Vijay wants an exact savings breakdown plus a high, medium, or low priority indicator, and a clear report showing model-wise cost and optimisation opportunities.

The product now emphasises exact monthly and annual savings, a visible lever breakdown, and honest low-savings messaging. I also retained editable workload fields and source links so the report can be reviewed before saving or sharing. The public report should remain concise, visually clear, and suitable for team discussion.

## Sample validation scenarios — not real conversations

### Sample A: support chat platform
Illustrative role: AI platform engineer at a 40-person B2B SaaS company. Illustrative spend: $12,000 per month. Hypothesized quote: “We know the bill is rising, but nobody has time to compare every model.” Hypothesized quote: “Caching is the first lever I would evaluate because our system prompt is repeated.” Hypothesized quote: “I need sources for the pricing and quality assumptions before I share the report.”

Product change to test: prefill a 40,000-request chat workload with 1,800 input tokens, 350 output tokens, 35% repeated-prefix share, and `good_enough` quality. The user should be able to edit the model and every inferred number.

### Sample B: nightly ticket classification
Illustrative role: engineering lead at a 120-person operations software company. Illustrative spend: $28,000 per month. Hypothesized quote: “We run simple tagging overnight and should not need our best model.” Hypothesized quote: “Batch is useful because latency is not important after midnight.” Hypothesized quote: “If a report says frontier, I want to see the benchmark or provider note.”

Product change to test: prefill a 200,000-request classification workload that is 100% batchable and prefers the cheapest model that works. The result should show batch savings and avoid claiming a cache benefit on a model not selected.

### Sample C: multi-workload enterprise assistant
Illustrative role: senior backend engineer at a 25-person developer-tools company. Illustrative spend: $6,500 per month. Hypothesized quote: “I need one report for chat and extraction rather than separate spreadsheets.” Hypothesized quote: “The public link is useful when I need to justify the change to my director.” Hypothesized quote: “An email is welcome only after I have seen the number.”

Product change to test: combine support chat and ticket classification into the sample two-line workload. Keep email capture after results and strip all private lead fields from the public URL.
