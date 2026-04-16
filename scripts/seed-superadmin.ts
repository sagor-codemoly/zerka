/**
 * Idempotent superadmin seed.
 *
 *   SEED_SUPERADMIN_EMAIL=andreas@example.com \
 *   SEED_SUPERADMIN_PASSWORD='change-me' \
 *   MONGODB_URI=mongodb://... \
 *   npm run seed:superadmin
 */

import bcrypt from "bcryptjs";
import { connectMongo } from "../lib/db/mongoose";
import { User } from "../lib/db/models/User";
import { Profile } from "../lib/db/models/Profile";

async function main() {
  const email = process.env.SEED_SUPERADMIN_EMAIL;
  const password = process.env.SEED_SUPERADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("SEED_SUPERADMIN_EMAIL and SEED_SUPERADMIN_PASSWORD required");
  }

  await connectMongo();

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (existing.role !== "superadmin") {
      existing.role = "superadmin";
      await existing.save();
      console.log(`Promoted ${email} to superadmin.`);
    } else {
      console.log(`${email} is already superadmin — no change.`);
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    role: "superadmin",
    emailVerifiedAt: new Date(),
  });

  await Profile.create({
    userId: user._id,
    firstName: "Super",
    lastName: "Admin",
  });

  console.log(`Created superadmin ${email}.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
