import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class MaxformsOAuth2Api implements ICredentialType {
	name = 'maxformsOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'Maxforms OAuth2 API';

	documentationUrl = 'https://maxforms.com/help/notifications-integrations/n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://app.maxforms.com/oauth/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://api.maxforms.com/oauth/token',
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: 'forms:read submissions:read webhooks:write',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'body',
		},
	];
}
