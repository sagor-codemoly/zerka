"use client";

import * as React from "react";
import { Download } from "lucide-react";
import type { ClientDTO } from "@/lib/actions/clients";
import type { TreatmentDTO } from "@/lib/actions/treatments";
import { generateClientCardPdf } from "@/lib/pdf/clientCardPdf";

type Props = {
  client: ClientDTO;
  treatments: TreatmentDTO[];
  consultations: TreatmentDTO[];
};

export function DownloadClientCardButton({
  client,
  treatments,
  consultations,
}: Props) {
  const [busy, setBusy] = React.useState(false);

  const download = () => {
    setBusy(true);
    try {
      const blob = generateClientCardPdf({ client, treatments, consultations });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zerka-kundkort-${client.lastName}-${client.firstName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={download}
      disabled={busy}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-input px-3 text-sm hover:bg-muted disabled:opacity-60"
    >
      <Download className="h-4 w-4" />
      {busy ? "Förbereder …" : "Kundkort PDF"}
    </button>
  );
}
