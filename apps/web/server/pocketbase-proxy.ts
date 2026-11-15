import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import type { RequestHandler } from 'express';

const upstream = new URL(process.env.POCKETBASE_URL ?? 'http://127.0.0.1:8090');
const proxyRequest = upstream.protocol === 'https:' ? httpsRequest : httpRequest;
const allowedPath = /^\/api\/(?:health|realtime|collections\/(?:users|suppliers|supplier_products|inquiries|saved_suppliers)\/(?:records(?:\/[a-z0-9]{15})?|auth-with-password|auth-refresh))$/;

export const pocketbaseProxy: RequestHandler = (request, response) => {
	const url = new URL(request.url, 'http://localhost');
	if (!allowedPath.test(url.pathname)) {
		response.status(404).json({ message: 'Route not found' });
		return;
	}

	const headers: Record<string, string> = {};
	for (const key of ['authorization', 'content-type', 'content-length', 'accept', 'last-event-id']) {
		const value = request.get(key);
		if (value) headers[key] = value;
	}
	if (request.ip) headers['x-real-ip'] = request.ip;

	const target = new URL(upstream);
	target.pathname = upstream.pathname.replace(/\/$/, '') + url.pathname;
	target.search = url.search;
	const forwarded = proxyRequest(target, { method: request.method, headers }, (result) => {
		response.status(result.statusCode ?? 502);
		for (const key of ['content-type', 'content-length', 'retry-after']) {
			const value = result.headers[key];
			if (value) response.setHeader(key, value);
		}
		response.setHeader('Cache-Control', 'no-store');
		if (result.headers['content-type']?.startsWith('text/event-stream')) {
			response.setHeader('X-Accel-Buffering', 'no');
			response.flushHeaders();
		}
		result.pipe(response);
	});
	forwarded.once('error', () => {
		if (response.headersSent) response.destroy();
		else response.status(502).json({ message: 'Marketplace database unavailable' });
	});
	response.once('close', () => forwarded.destroy());
	request.pipe(forwarded);
};
