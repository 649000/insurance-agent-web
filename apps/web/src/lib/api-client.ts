import { auth } from './firebase';

const getApiBaseUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured.');
  }
  return baseUrl.replace(/\/+$/, '');
};

/**
 * Call an authenticated AWS API Gateway endpoint using the current Firebase Auth ID token.
 */
export async function callApi<TResponse>(
  path: string,
  body: Record<string, unknown>,
  method: 'POST' | 'GET' = 'POST',
): Promise<TResponse> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in to call backend APIs.');
  }

  const token = await user.getIdToken();
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: method === 'GET' ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed (${response.status}): ${errorText}`);
  }

  return (await response.json()) as TResponse;
}

export interface PresignedUploadResponse {
  upload_url: string;
  object_key: string;
  expires_in_seconds: number;
}

/**
 * Request a short-lived S3 presigned PUT URL and upload a policy document directly to S3.
 */
export async function uploadPolicyDocument(file: File): Promise<string> {
  const { upload_url, object_key } = await callApi<PresignedUploadResponse>(
    '/documents/upload-url',
    {
      filename: file.name,
      content_type: file.type || 'application/pdf',
    },
  );

  const uploadResponse = await fetch(upload_url, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/pdf',
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error(`Document upload failed (${uploadResponse.status}).`);
  }

  return object_key;
}
