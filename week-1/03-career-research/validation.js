import { asObject, readString } from "../shared/validate.js";

export function validateCareerRequest(rawBody) {
  const errors = [];
  const body = asObject(rawBody);
  if (!body) return { errors: ["Request body must be a JSON object."], value: null };

  const targetRole = readString(body, "targetRole", errors, { max: 100 });
  const experienceLevel = readString(body, "experienceLevel", errors, { max: 50 });
  const location = readString(body, "location", errors, { max: 100 });

  let currentSkills;
  if (!Array.isArray(body.currentSkills)) {
    errors.push('"currentSkills" must be an array of strings (it may be empty).');
  } else if (body.currentSkills.length > 50) {
    errors.push('"currentSkills" can contain at most 50 items.');
  } else if (body.currentSkills.some((s) => typeof s !== "string" || s.trim() === "" || s.length > 50)) {
    errors.push('Every item in "currentSkills" must be a non-empty string of at most 50 characters.');
  } else {
    currentSkills = [...new Set(body.currentSkills.map((s) => s.trim()))];
  }

  let weeksAvailable;
  if (body.weeksAvailable !== undefined && body.weeksAvailable !== null) {
    if (!Number.isInteger(body.weeksAvailable) || body.weeksAvailable < 1 || body.weeksAvailable > 52) {
      errors.push('"weeksAvailable" must be an integer between 1 and 52.');
    } else {
      weeksAvailable = body.weeksAvailable;
    }
  }

  return {
    errors,
    value: errors.length ? null : { targetRole, experienceLevel, location, currentSkills, weeksAvailable },
  };
}
