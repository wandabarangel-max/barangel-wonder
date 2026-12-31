# Scheduled Wonder AI resource-discovery agent

Wonder AI now includes a Vercel Cron endpoint for a daily, bounded discovery run by the Free GPU Orchestrator agent.

## What it does

- Researches open video and image models, public AI video demos, free or quota-limited AI creation sites, and GPU environments.
- Checks the source metadata returned by the configured AI Gateway/search tools.
- Stages candidate links on the private/review staging branch through the existing agent-control pipeline.
- Leaves candidates marked `pending_review`. It does not publish them to the public catalogue, modify project settings, or start paid GPU jobs.

This is scheduled serverless execution, not a continuously running process. The daily run uses the existing free-provider router by default, with an optional Vercel AI Gateway route when authorised. It depends on Vercel Cron availability, at least one configured chat/search provider, and GitHub staging access.

## Enable it

1. In the Vercel project, add a strong random `CRON_SECRET` environment variable for Production.
2. Ensure the Vercel project has the GitHub token and repository configuration needed by the existing agent staging system. Keep those secrets in Vercel only.
3. Deploy the branch after review and merge.
4. Vercel Cron calls `/api/cron/agent-discovery` daily at 03:00 UTC and sends `Authorization: Bearer <CRON_SECRET>`.
5. Review pending discoveries in the Wonder AI Admin → Agent Control area. Approve candidates individually before they enter the public learning catalogue.

Do not expose the CRON secret or GitHub token in browser code, chat, public notebooks or source files.
