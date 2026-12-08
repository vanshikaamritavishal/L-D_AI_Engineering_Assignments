import { asObject, readOptionalString, readString } from "../shared/validate.js";

export function validateEvaluateRequest(rawBody) {
  const errors = [];
  const body = asObject(rawBody);
  if (!body) return { errors: ["Request body must be a JSON object."], value: null };

  const topic = readString(body, "topic", errors, { max: 100 });
  const difficulty = readString(body, "difficulty", errors, { max: 50 });
  const question = readString(body, "question", errors, { max: 1000 });
  const candidateAnswer = readString(body, "candidateAnswer", errors, { max: 5000 });
  
  const referenceAnswer = readOptionalString(body, "referenceAnswer", errors, { max: 5000 });

  return {
    errors,
    value: errors.length ? null : { topic, difficulty, question, candidateAnswer, referenceAnswer },
  };
}
