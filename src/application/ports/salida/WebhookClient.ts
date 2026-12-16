export interface WebhookResponse {
    status: number;
    body: unknown;
}

export interface WebhookClient {
    enviar(url: string, payload: object): Promise<WebhookResponse>;
}