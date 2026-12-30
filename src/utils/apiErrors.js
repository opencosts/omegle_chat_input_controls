export function getApiErrorMessage(error) {
  const responseMessage = error?.response?.data?.message;
  if (typeof responseMessage === 'string' && responseMessage.trim()) {
    return responseMessage;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'An unexpected API error occurred.';
}
