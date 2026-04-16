"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Search } from "lucide-react";

export function AdminUsersSearchBar() {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [city, setCity] = React.useState(sp.get("city") ?? "");
  const [company, setCompany] = React.useState(sp.get("company") ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    if (city.trim()) next.set("city", city.trim());
    if (company.trim()) next.set("company", company.trim());
    router.replace(`/admin/users${next.toString() ? `?${next.toString()}` : ""}`);
  };

  const clear = () => {
    setQ("");
    setCity("");
    setCompany("");
    router.replace("/admin/users");
  };

  const exportHref = `/api/admin/users/export${
    sp.toString() ? `?${sp.toString()}` : ""
  }`;

  return (
    <form
      onSubmit={submit}
      className="flex flex-wrap items-end gap-3 rounded-xl bg-card p-4 shadow-sm"
    >
      <div className="w-full min-w-0 flex-1 sm:min-w-[220px]">
        <label className="mb-1 block text-xs text-ios-secondaryLabel">
          Sök (namn/företag/org/telefon/adress)
        </label>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Sök…"
        />
      </div>
      <div className="w-full sm:w-44">
        <label className="mb-1 block text-xs text-ios-secondaryLabel">
          Ort
        </label>
        <Input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Stad"
        />
      </div>
      <div className="w-full sm:w-56">
        <label className="mb-1 block text-xs text-ios-secondaryLabel">
          Företag
        </label>
        <Input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Företagsnamn"
        />
      </div>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto">
        <Button type="submit" size="sm">
          <Search className="h-4 w-4" /> Sök
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={clear}>
          Återställ
        </Button>
        <a
          href={exportHref}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-input px-3 text-sm hover:bg-muted"
        >
          <Download className="h-4 w-4" /> CSV
        </a>
      </div>
    </form>
  );
}
