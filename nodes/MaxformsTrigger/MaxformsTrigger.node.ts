import type {
	IDataObject,
	IHookFunctions,
	ILoadOptionsFunctions,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
	IHttpRequestMethods,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

const API_BASE = 'https://api.maxforms.com';

interface MaxformsSubscription {
	id: string;
	form_id: string;
	target_url: string;
	event: string;
	platform: string | null;
}

async function maxformsApiRequest(
	this: IHookFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body?: IDataObject,
	qs?: IDataObject,
) {
	return await this.helpers.httpRequestWithAuthentication.call(this, 'maxformsOAuth2Api', {
		method,
		url: `${API_BASE}${endpoint}`,
		body,
		qs,
		json: true,
	});
}

export class MaxformsTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Maxforms Trigger',
		name: 'maxformsTrigger',
		icon: 'file:maxforms.svg',
		group: ['trigger'],
		version: 1,
		description: 'Starts a workflow when a Maxforms form receives a new submission',
		defaults: {
			name: 'Maxforms Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'maxformsOAuth2Api',
				required: true,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Form Name or ID',
				name: 'formId',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getForms',
				},
				required: true,
				default: '',
				description:
					'The form whose submissions trigger this workflow. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
		],
	};

	methods = {
		loadOptions: {
			async getForms(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const forms = (await maxformsApiRequest.call(this, 'GET', '/v1/forms/automations/forms')) as Array<{
					id: string;
					name: string;
				}>;

				return forms.map((form) => ({ name: form.name, value: form.id }));
			},
		},
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default');
				const formId = this.getNodeParameter('formId') as string;

				const subscriptions = (await maxformsApiRequest.call(
					this,
					'GET',
					'/v1/forms/automations/subscriptions',
					undefined,
					{ form_id: formId },
				)) as MaxformsSubscription[];

				const existing = subscriptions.find(
					(subscription) => subscription.target_url === webhookUrl,
				);

				if (existing === undefined) {
					return false;
				}

				this.getWorkflowStaticData('node').subscriptionId = existing.id;

				return true;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default');
				const formId = this.getNodeParameter('formId') as string;

				const response = (await maxformsApiRequest.call(this, 'POST', '/v1/forms/automations/subscribe', {
					form_id: formId,
					target_url: webhookUrl,
					event: 'submission.created',
					platform: 'n8n',
				})) as { id: string };

				this.getWorkflowStaticData('node').subscriptionId = response.id;

				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node');

				if (staticData.subscriptionId === undefined) {
					return true;
				}

				try {
					await maxformsApiRequest.call(
						this,
						'DELETE',
						`/v1/forms/automations/unsubscribe/${staticData.subscriptionId}`,
					);
				} catch {
					return false;
				}

				delete staticData.subscriptionId;

				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		return {
			workflowData: [this.helpers.returnJsonArray(this.getBodyData())],
		};
	}
}
