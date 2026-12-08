/** Returns the body if it is a plain JSON object, otherwise null. */
export function asObject(body) {
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

/** Required non-empty string. Pushes an error message and returns undefined if invalid. */
export function readString(body, field, errors, { max = 2000 } = {}) {
  const value = body[field];
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`"${field}" must be a non-empty string.`);
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    errors.push(`"${field}" must be at most ${max} characters.`);
    return undefined;
  }
  return trimmed;
}


export function readOptionalString(body, field, errors, opts) {
  if (body[field] === undefined || body[field] === null) return undefined;
  return readString(body, field, errors, opts);
}

export function validatePromptBody(rawBody, { max = 1000 } = {}) {
  const errors = [];
  const body = asObject(rawBody);
  if (!body) return { errors: ["Request body must be a JSON object."], value: null, body: null };
  const prompt = readString(body, "prompt", errors, { max });
  return { errors, value: errors.length ? null : { prompt }, body };
}
