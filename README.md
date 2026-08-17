# n8n-nodes-maxforms

This is an n8n community node for [Maxforms](https://maxforms.com), a SaaS form builder. It starts your n8n workflows the moment a Maxforms form receives a new submission, delivered by REST Hooks — no polling.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-maxforms`.

## Operations

**Maxforms Trigger** — fires when a form receives a new submission (`submission.created`). The node registers a REST Hook subscription on activation and removes it on deactivation. Re-activating a restored workflow detects an existing subscription instead of creating a duplicate.

The trigger outputs one item per submission: `id`, `form_id`, `form_name`, `submitted_at`, plus one `field_*` entry per form field. Multi-value fields arrive as comma-joined strings.

## Credentials

The node uses OAuth2 with credentials you issue yourself:

1. In Maxforms, go to **Workspace settings → OAuth Apps** (admin or owner role required) and register an app.
2. Use your n8n instance's OAuth callback as the redirect URI: `https://<your-n8n-domain>/rest/oauth2-credential/callback` — the credential screen in n8n shows the exact URL.
3. Copy the client ID and the one-time client secret into a **Maxforms OAuth2 API** credential in n8n, then connect.

Access tokens live 24 hours and refresh automatically; a connection only needs re-authorizing after more than a year of complete inactivity.

## Compatibility

Requires n8n 1.0 or later and a Maxforms account.

## Resources

- [Maxforms n8n guide](https://maxforms.com/help/notifications-integrations/n8n)
- [Maxforms API reference](https://maxforms.com/help/developers/api/reference)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## License

[MIT](LICENSE.md)
