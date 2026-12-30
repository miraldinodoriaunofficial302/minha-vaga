import crypto from "crypto";

const createHash = crypto.randomBytes(32).toString("hex");
export default createHash