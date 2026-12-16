# METRICS

## North Star

The North Star is **qualified reports saved per week**: a user completed the workload, saw a defensible report, and entered an email or generated a public share URL. It matches the product's infrequent lead-generation pattern better than visits or daily active users.

## Three input metrics

1. **Workload completion rate:** percentage of starters that calculate at least one line. This shows whether the input is understandable.
2. **Public report creation rate:** percentage of completed calculations that create a share URL. This measures evidence of usefulness and growth-loop activation.
3. **Lead-to-qualified-call rate:** percentage of report saves with a company, role, and spend band that book or complete a Meterline review. This measures conversion quality.

## Instrument first

Track event names, timestamps, and privacy-safe properties: `workload_started`, `intake_success`, `intake_fallback`, `workload_calculated`, `report_created`, `share_clicked`, `lead_submitted`, `lead_email_sent`, `call_booked`, and `high_savings_report_seen`. Store no full prompts, email, or unbounded payloads in analytics.

## Direction-change threshold

Change direction if, over four consecutive weeks, fewer than 40% of workload starters produce a calculation or fewer than 10% of calculations create a public report. If the tool is accurate but low-converting, improve examples and distribution. If the cost engine is producing low or implausible savings, stop growth and revisit catalog and quality-tier assumptions.
