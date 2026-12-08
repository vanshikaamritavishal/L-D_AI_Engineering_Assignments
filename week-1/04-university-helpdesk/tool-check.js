
import { getUniversityInformation } from "./tool.js";

console.log("1) valid topic:");
console.log(await getUniversityInformation.invoke({ topic: "library" }));

console.log("\n2) unknown topic:");
console.log(await getUniversityInformation.invoke({ topic: "hostel wifi" }));

console.log("\n3) invalid argument type (should fail Zod validation):");
try {
  await getUniversityInformation.invoke({ topic: 123 });
  console.log("UNEXPECTED: no error");
} catch (err) {
  console.log("Validation failed as expected:", String(err.message).slice(0, 150));
}
