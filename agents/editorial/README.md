# AI Editorial Agent

1. Add repository Actions secret `OPENAI_API_KEY`.
2. Optionally add repository variable `OPENAI_MODEL` (default: `gpt-6.2-astra`).
3. Open Actions → Generate editorial draft → Run workflow.
4. Enter a Greek topic, choose a section and optionally provide source URLs.
5. Download the `fos-editorial-draft` artifact.

The agent uses the OpenAI Responses API with web search. It records returned source references and produces Markdown plus JSON. It never commits or publishes drafts automatically. Every output requires source verification and human/theological approval.
