/**
 * Ensure indexes for every Mongoose model.
 *   npm run mongo:indexes
 */

import { connectMongo } from "../lib/db/mongoose";
import { User } from "../lib/db/models/User";
import { Profile } from "../lib/db/models/Profile";
import { GdprConsent } from "../lib/db/models/GdprConsent";
import { Client } from "../lib/db/models/Client";
import { Treatment } from "../lib/db/models/Treatment";
import { ConsentForm } from "../lib/db/models/ConsentForm";
import { StaffMember } from "../lib/db/models/StaffMember";
import { Device } from "../lib/db/models/Device";
import { Inspection } from "../lib/db/models/Inspection";
import { FunctionalCheck } from "../lib/db/models/FunctionalCheck";

async function main() {
  await connectMongo();
  await Promise.all([
    User.syncIndexes(),
    Profile.syncIndexes(),
    GdprConsent.syncIndexes(),
    Client.syncIndexes(),
    Treatment.syncIndexes(),
    ConsentForm.syncIndexes(),
    StaffMember.syncIndexes(),
    Device.syncIndexes(),
    Inspection.syncIndexes(),
    FunctionalCheck.syncIndexes(),
  ]);
  console.log("Indexes in sync.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
