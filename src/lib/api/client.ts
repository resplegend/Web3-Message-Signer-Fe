"use client";

import axios from "axios";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export type VerifySignaturePayload = {
  message: string;
  signature: `0x${string}`;
};

export type VerifySignatureResponse = {
  isValid: boolean;
  signer: `0x${string}` | null;
  originalMessage: string;
  reason?: string;
};

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: false,
});

export async function postVerifySignature(
  payload: VerifySignaturePayload
): Promise<VerifySignatureResponse> {
  const { data } = await api.post<VerifySignatureResponse>(
    "/api/verify-signature",
    payload
  );

  return data;
}

