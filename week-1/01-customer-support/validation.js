import { ALLOWED_TONES } from "./policies.js";
import { asObject, readString } from "../shared/validate.js";

export function validateSupportRequest(rawBody) {
  const errors = [];
  const body = asObject(rawBody);
  if (!body) return { errors: ["Request body must be a JSON object."], value: null };

  const customerName = readString(body, "customerName", errors, { max: 100 });
  const complaint = readString(body, "complaint", errors, { max: 2000 });

  let tone;
  const allowed = ALLOWED_TONES.join(", ");
  if (typeof body.tone !== "string") {
    errors.push(`"tone" must be one of: ${allowed}.`);
  } else {
    const normalized = body.tone.trim().toLowerCase();
    if (ALLOWED_TONES.includes(normalized)) tone = normalized;
    else errors.push(`"tone" must be one of: ${allowed}.`);
  }

  return { errors, value: errors.length ? null : { customerName, complaint, tone } };
}
