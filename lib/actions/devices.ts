"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { Device } from "@/lib/db/models/Device";

const certificateSchema = z.object({
  name: z.string().trim().default(""),
  url: z.string().trim().default(""),
});

const deviceSchema = z.object({
  identity: z.object({
    manufacturer: z.string().trim().default(""),
    model: z.string().trim().default(""),
    serial: z.string().trim().default(""),
    equipmentType: z.string().trim().default(""),
    radiationSourceType: z.string().trim().default(""),
    wavelengths: z.array(z.string()).default([]),
  }),
  location: z.object({
    clinic: z.string().trim().default(""),
    address: z.string().trim().default(""),
    room: z.string().trim().default(""),
  }),
  supplier: z.object({
    name: z.string().trim().default(""),
    deliveryDate: z.string().trim().default(""),
    inServiceDate: z.string().trim().default(""),
  }),
  intendedTreatments: z.array(z.string()).default([]),
  handpiecesCount: z.number().nullable().default(null),
  status: z.enum(["active", "inactive", "decommissioned"]).default("active"),
  certificates: z.array(certificateSchema).default([]),
});

export type DeviceInput = z.infer<typeof deviceSchema>;

export type DeviceActionDTO = {
  id: string;
  date: string;
  actionType: string;
  notes: string;
};

export type DeviceDeviationDTO = {
  id: string;
  date: string;
  description: string;
  status: "open" | "investigating" | "resolved";
};

export type DeviceDTO = {
  id: string;
  identity: DeviceInput["identity"];
  location: DeviceInput["location"];
  supplier: {
    name: string;
    deliveryDate: string | null;
    inServiceDate: string | null;
  };
  intendedTreatments: string[];
  handpiecesCount: number | null;
  status: DeviceInput["status"];
  certificates: { name: string; url: string }[];
  actions: DeviceActionDTO[];
  deviations: DeviceDeviationDTO[];
  createdAt: string;
};

type LeanDevice = {
  _id: Types.ObjectId;
  identity?: Partial<DeviceInput["identity"]> | null;
  location?: Partial<DeviceInput["location"]> | null;
  supplier?:
    | {
        name?: string;
        deliveryDate?: Date | null;
        inServiceDate?: Date | null;
      }
    | null;
  intendedTreatments?: string[] | null;
  handpiecesCount?: number | null;
  status?: DeviceInput["status"];
  certificates?: { name?: string; url?: string; publicId?: string }[] | null;
  actions?:
    | {
        _id: Types.ObjectId;
        date: Date;
        actionType?: string;
        notes?: string;
      }[]
    | null;
  deviations?:
    | {
        _id: Types.ObjectId;
        date: Date;
        description: string;
        status: "open" | "investigating" | "resolved";
      }[]
    | null;
  createdAt?: Date;
};

function toDTO(doc: LeanDevice): DeviceDTO {
  return {
    id: String(doc._id),
    identity: {
      manufacturer: doc.identity?.manufacturer ?? "",
      model: doc.identity?.model ?? "",
      serial: doc.identity?.serial ?? "",
      equipmentType: doc.identity?.equipmentType ?? "",
      radiationSourceType: doc.identity?.radiationSourceType ?? "",
      wavelengths: doc.identity?.wavelengths ?? [],
    },
    location: {
      clinic: doc.location?.clinic ?? "",
      address: doc.location?.address ?? "",
      room: doc.location?.room ?? "",
    },
    supplier: {
      name: doc.supplier?.name ?? "",
      deliveryDate: doc.supplier?.deliveryDate
        ? doc.supplier.deliveryDate.toISOString()
        : null,
      inServiceDate: doc.supplier?.inServiceDate
        ? doc.supplier.inServiceDate.toISOString()
        : null,
    },
    intendedTreatments: doc.intendedTreatments ?? [],
    handpiecesCount: doc.handpiecesCount ?? null,
    status: doc.status ?? "active",
    certificates: (doc.certificates ?? []).map((c) => ({
      name: c.name ?? "",
      url: c.url ?? "",
    })),
    actions: (doc.actions ?? []).map((a) => ({
      id: String(a._id),
      date: a.date.toISOString(),
      actionType: a.actionType ?? "",
      notes: a.notes ?? "",
    })),
    deviations: (doc.deviations ?? []).map((d) => ({
      id: String(d._id),
      date: d.date.toISOString(),
      description: d.description,
      status: d.status,
    })),
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

export async function listMyDevices(): Promise<DeviceDTO[]> {
  const session = await requireSession();
  await connectMongo();
  const docs = await Device.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map(toDTO);
}

export async function getMyDevice(id: string): Promise<DeviceDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await Device.findOne({ _id: id, userId: session.user.id }).lean();
  return doc ? toDTO(doc) : null;
}

export async function createDevice(input: DeviceInput): Promise<{ id: string }> {
  const session = await requireSession();
  const parsed = deviceSchema.safeParse(input);
  if (!parsed.success) throw new Error("invalid");
  await connectMongo();
  const doc = await Device.create({
    userId: session.user.id,
    identity: parsed.data.identity,
    location: parsed.data.location,
    supplier: {
      name: parsed.data.supplier.name,
      deliveryDate: parsed.data.supplier.deliveryDate
        ? new Date(parsed.data.supplier.deliveryDate)
        : null,
      inServiceDate: parsed.data.supplier.inServiceDate
        ? new Date(parsed.data.supplier.inServiceDate)
        : null,
    },
    intendedTreatments: parsed.data.intendedTreatments,
    handpiecesCount: parsed.data.handpiecesCount,
    status: parsed.data.status,
    certificates: parsed.data.certificates,
  });
  revalidatePath("/devices");
  return { id: String(doc._id) };
}

export async function updateDevice(
  id: string,
  input: DeviceInput
): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid");
  const session = await requireSession();
  const parsed = deviceSchema.safeParse(input);
  if (!parsed.success) throw new Error("invalid");
  await connectMongo();
  await Device.updateOne(
    { _id: id, userId: session.user.id },
    {
      $set: {
        identity: parsed.data.identity,
        location: parsed.data.location,
        supplier: {
          name: parsed.data.supplier.name,
          deliveryDate: parsed.data.supplier.deliveryDate
            ? new Date(parsed.data.supplier.deliveryDate)
            : null,
          inServiceDate: parsed.data.supplier.inServiceDate
            ? new Date(parsed.data.supplier.inServiceDate)
            : null,
        },
        intendedTreatments: parsed.data.intendedTreatments,
        handpiecesCount: parsed.data.handpiecesCount,
        status: parsed.data.status,
        certificates: parsed.data.certificates,
      },
    }
  );
  revalidatePath("/devices");
  revalidatePath(`/devices/${id}`);
}

export async function deleteDevice(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.deleteOne({ _id: id, userId: session.user.id });
  revalidatePath("/devices");
}

export async function setDeviceStatus(
  id: string,
  status: DeviceInput["status"]
): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.updateOne(
    { _id: id, userId: session.user.id },
    { $set: { status } }
  );
  revalidatePath(`/devices/${id}`);
}

export async function addDeviceAction(
  deviceId: string,
  data: { date: string; actionType: string; notes: string }
): Promise<void> {
  if (!Types.ObjectId.isValid(deviceId)) throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.updateOne(
    { _id: deviceId, userId: session.user.id },
    {
      $push: {
        actions: {
          date: data.date ? new Date(data.date) : new Date(),
          actionType: data.actionType,
          notes: data.notes,
        },
      },
    }
  );
  revalidatePath(`/devices/${deviceId}`);
}

export async function removeDeviceAction(
  deviceId: string,
  actionId: string
): Promise<void> {
  if (!Types.ObjectId.isValid(deviceId) || !Types.ObjectId.isValid(actionId))
    throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.updateOne(
    { _id: deviceId, userId: session.user.id },
    { $pull: { actions: { _id: new Types.ObjectId(actionId) } } }
  );
  revalidatePath(`/devices/${deviceId}`);
}

export async function addDeviceDeviation(
  deviceId: string,
  data: {
    date: string;
    description: string;
    status: "open" | "investigating" | "resolved";
  }
): Promise<void> {
  if (!Types.ObjectId.isValid(deviceId)) throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.updateOne(
    { _id: deviceId, userId: session.user.id },
    {
      $push: {
        deviations: {
          date: data.date ? new Date(data.date) : new Date(),
          description: data.description,
          status: data.status,
        },
      },
    }
  );
  revalidatePath(`/devices/${deviceId}`);
}

export async function removeDeviceDeviation(
  deviceId: string,
  deviationId: string
): Promise<void> {
  if (
    !Types.ObjectId.isValid(deviceId) ||
    !Types.ObjectId.isValid(deviationId)
  )
    throw new Error("invalid");
  const session = await requireSession();
  await connectMongo();
  await Device.updateOne(
    { _id: deviceId, userId: session.user.id },
    { $pull: { deviations: { _id: new Types.ObjectId(deviationId) } } }
  );
  revalidatePath(`/devices/${deviceId}`);
}
