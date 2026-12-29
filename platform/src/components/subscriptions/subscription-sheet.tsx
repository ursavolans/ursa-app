// Sheet for creating or editing a Subscription (#477): price, currency, cycle, renewal date,
// status (Active / Trial / Paused), Today reminder window, payment method, link, note, and Mark renewed.
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Chip } from "~/components/ui/chip";
import { Field, Input, Textarea } from "~/components/ui/field";
import { Segmented } from "~/components/ui/segmented";
import { FormHead, SheetBody, SheetFrame } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { useCollection, useRecords } from "~/data/use-data";
import { type Day, addDays, isDay, today } from "~/lib/dates";
import { draftStore } from "~/lib/drafts";
import { dayMonth, dayMonthYear } from "~/lib/format";
import { newId } from "~/lib/id";
import { linkParse, linkSite } from "~/lib/links";
import {
  COMMON_CURRENCIES,
  DEFAULT_REMIND_DAYS,
  MAX_REMIND_DAYS,
  type SubscriptionCycle,
  type SubscriptionStatus,
  advanceRenewalDate,
  normalizeCurrency,
} from "~/lib/subscriptions";

export type SubscriptionSheetTarget = { mode: "new" } | { mode: "edit"; id: string } | null;

type SubDraft = {
  name: string;
  amount: string;
  currency: string;
  cycle: SubscriptionCycle;
  nextRenewal: Day;
  status: SubscriptionStatus;
  remindDays: string;
  paymentMethod: string;
  url: string;
  note: string;
};

const REMIND_PRESETS = [
  { days: 0, label: "Off" },
  { days: 1, label: "1d" },
  { days: 3, label: "3d" },
  { days: 7, label: "7d" },
  { days: 14, label: "14d" },
] as const;

const drafts = draftStore<SubDraft>("subscription");

export function SubscriptionSheet({
  target,
  onOpenChange,
  onTop,
}: {
  target: SubscriptionSheetTarget;
  onOpenChange: (open: boolean) => void;
  onTop?: boolean;
}) {
  const open = target !== null;
  const [shown, setShown] = useState(target);
  if (target && target !== shown) setShown(target);

  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} onTop={onTop} split>
      {shown ? (
        <SubscriptionForm
          key={shown.mode === "edit" ? `edit:${shown.id}` : "new"}
          target={shown}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </SheetFrame>
  );
}

function SubscriptionForm({
  target,
  onClose,
}: {
  target: NonNullable<SubscriptionSheetTarget>;
  onClose: () => void;
}) {
  const rows = useCollection("subscriptions").data ?? [];
  const records = useRecords("subscriptions");
  const editId = target.mode === "edit" ? target.id : null;
  const found = editId ? rows.find((r) => r.id === editId) : undefined;
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  const editing = found ?? known;

  const draftKey = editId ? `e:${editId}` : "new";
  const initial = (): SubDraft => {
    const saved = drafts.get(draftKey);
    if (saved) return saved;
    if (editing) {
      return {
        name: editing.name,
        amount: String(editing.amount),
        currency: editing.currency,
        cycle: editing.cycle,
        nextRenewal: editing.nextRenewal,
        status: editing.status,
        remindDays: String(editing.remindDays),
        paymentMethod: editing.paymentMethod,
        url: editing.url,
        note: editing.note,
      };
    }
    return {
      name: "",
      amount: "",
      currency: "EUR",
      cycle: "monthly",
      nextRenewal: addDays(today(), 30),
      status: "active",
      remindDays: String(DEFAULT_REMIND_DAYS),
      paymentMethod: "",
      url: "",
      note: "",
    };
  };

  const [form, setForm] = useState<SubDraft>(initial);
  const [dirty, setDirty] = useState(() => drafts.has(draftKey));
  const finished = useRef(false);
  const [madeId] = useState(newId);

  useEffect(() => {
    if (finished.current || !dirty) drafts.delete(draftKey);
    else drafts.set(draftKey, form);
  }, [draftKey, form, dirty]);

  const patch = (part: Partial<SubDraft>) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...part }));
  };

  const finish = () => {
    finished.current = true;
    drafts.delete(draftKey);
    onClose();
  };

  const sheetSave = useSheetSave();
  const nameTrim = form.name.trim();
  const parsedAmount = Number(form.amount.replace(",", ".").trim());
  const amountValid =
    form.amount.trim() !== "" &&
    Number.isFinite(parsedAmount) &&
    parsedAmount >= 0 &&
    parsedAmount <= 1_000_000;
  const dateValid = isDay(form.nextRenewal);
  const parsedRemind = Number(form.remindDays.trim() || "0");
  const remindValid =
    Number.isInteger(parsedRemind) && parsedRemind >= 0 && parsedRemind <= MAX_REMIND_DAYS;
  const parsedUrl = linkParse(form.url);
  const urlInvalid = form.url.trim().length > 0 && !parsedUrl;
  const canSave = Boolean(nameTrim && amountValid && dateValid && remindValid && !urlInvalid);

  const buildPayload = (overrides?: Partial<{ nextRenewal: Day; status: SubscriptionStatus }>) => ({
    id: editing ? editing.id : madeId,
    name: nameTrim,
    amount: Math.round(parsedAmount * 100) / 100,
    currency: normalizeCurrency(form.currency),
    cycle: form.cycle,
    nextRenewal: overrides?.nextRenewal ?? form.nextRenewal,
    status: overrides?.status ?? form.status,
    remindDays: parsedRemind,
    paymentMethod: form.paymentMethod.trim().slice(0, 120),
    url: parsedUrl ? parsedUrl.href : "",
    note: form.note.trim(),
  });

  const onSave = async () => {
    if (!canSave) return;
    const payload = buildPayload();
    if (!(await sheetSave.run(() => records.saveAsync(payload, { silent: true })))) return;
    toast(editing ? "Subscription updated" : "Subscription added");
    finish();
  };

  const onMarkRenewed = async () => {
    if (!editing || !canSave) return;
    const prevDate = editing.nextRenewal;
    const prevStatus = editing.status;
    const nextDate = advanceRenewalDate(form.nextRenewal, form.cycle);
    const nextStatus: SubscriptionStatus = form.status === "trial" ? "active" : form.status;
    const payload = buildPayload({ nextRenewal: nextDate, status: nextStatus });
    if (!(await sheetSave.run(() => records.saveAsync(payload, { silent: true })))) return;
    finish();
    const label =
      nextDate.slice(0, 4) === today().slice(0, 4) ? dayMonth(nextDate) : dayMonthYear(nextDate);
    toast(`Renewed · next ${label}`, {
      action: {
        label: "Undo",
        run: () => {
          records.save({ id: editing.id, nextRenewal: prevDate, status: prevStatus });
          toast("Restored");
        },
      },
    });
  };

  const onDelete = () => {
    if (!editing) return;
    const { deletedAt: _d, createdAt: _c, updatedAt: _u, ...was } = editing;
    finish();
    records.remove(editing.id);
    toast("Subscription deleted", {
      action: {
        label: "Undo",
        run: () => {
          records.save({ ...was, id: newId() });
          toast("Restored");
        },
      },
    });
  };

  const currentCurrency = normalizeCurrency(form.currency);

  return (
    <div data-slot="sub-ed" className="flex min-h-0 flex-1 flex-col">
      <FormHead
        title={editing ? "Edit subscription" : "New subscription"}
        onCancel={finish}
        onSave={() => void onSave()}
        disabled={!canSave || sheetSave.busy}
      />
      <SheetBody>
        {sheetSave.failed ? <SaveErrorStrip /> : null}
        <Field label="Service">
          <Input
            maxLength={120}
            placeholder="e.g. Cloud storage, Music, AI"
            value={form.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </Field>
        <div data-slot="sub-price-row">
          <Field
            label="Price"
            error={form.amount.trim() && !amountValid ? "Enter a non-negative number." : undefined}
          >
            <Input
              type="text"
              inputMode="decimal"
              placeholder="9.99"
              aria-invalid={(form.amount.trim() !== "" && !amountValid) || undefined}
              value={form.amount}
              onChange={(e) => patch({ amount: e.target.value })}
            />
          </Field>
          <Field label="Currency">
            <Input
              maxLength={8}
              placeholder="EUR"
              value={form.currency}
              onChange={(e) => patch({ currency: e.target.value.toUpperCase() })}
            />
          </Field>
        </div>
        <div data-slot="sub-chips" role="group" aria-label="Common currencies">
          {COMMON_CURRENCIES.map((code) => (
            <Chip
              key={code}
              on={currentCurrency === code}
              onClick={() => patch({ currency: code })}
            >
              {code}
            </Chip>
          ))}
        </div>
        <div data-slot="sub-seg-field">
          <span data-slot="sub-field-label">Billing cycle</span>
          <Segmented
            label="Billing cycle"
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
              { value: "weekly", label: "Weekly" },
            ]}
            value={form.cycle}
            onChange={(cycle) => patch({ cycle })}
          />
        </div>
        <Field label="Next renewal">
          <Input
            type="date"
            value={form.nextRenewal}
            onChange={(e) => patch({ nextRenewal: e.target.value })}
          />
        </Field>
        <div data-slot="sub-seg-field">
          <span data-slot="sub-field-label">Status</span>
          <Segmented
            label="Status"
            options={[
              { value: "active", label: "Active" },
              { value: "trial", label: "Trial" },
              { value: "paused", label: "Paused" },
            ]}
            value={form.status}
            onChange={(status) => patch({ status })}
          />
        </div>
        <Field
          label="Remind on Today (days before)"
          error={!remindValid ? `Enter 0 to ${MAX_REMIND_DAYS}.` : undefined}
        >
          <div data-slot="sub-remind-row">
            <div data-slot="sub-chips" role="group" aria-label="Reminder presets">
              {REMIND_PRESETS.map((p) => (
                <Chip
                  key={p.days}
                  on={remindValid && parsedRemind === p.days}
                  onClick={() => patch({ remindDays: String(p.days) })}
                >
                  {p.label}
                </Chip>
              ))}
            </div>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_REMIND_DAYS}
              aria-label="Reminder days"
              value={form.remindDays}
              onChange={(e) => patch({ remindDays: e.target.value })}
            />
          </div>
        </Field>
        <Field label="Payment method (optional)">
          <Input
            maxLength={120}
            placeholder="e.g. Nordea Visa, Apple Pay"
            value={form.paymentMethod}
            onChange={(e) => patch({ paymentMethod: e.target.value })}
          />
        </Field>
        <Field
          label="Manage link (optional)"
          error={urlInvalid ? "Enter an http:// or https:// address." : undefined}
        >
          <Input
            type="url"
            inputMode="url"
            maxLength={2048}
            placeholder="https://…"
            aria-invalid={urlInvalid || undefined}
            value={form.url}
            onChange={(e) => patch({ url: e.target.value })}
          />
          {parsedUrl ? (
            <a
              data-slot="shop-open-link"
              href={parsedUrl.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open {linkSite(parsedUrl.href)} ↗
            </a>
          ) : null}
        </Field>
        <Field label="Note (optional)">
          <Textarea
            rows={2}
            maxLength={2000}
            placeholder="Plan tier, shared with, cancel terms…"
            value={form.note}
            onChange={(e) => patch({ note: e.target.value })}
          />
        </Field>
        {editing && editing.status !== "paused" ? (
          <div data-slot="sub-ed-renew">
            <Button
              variant="ghost"
              disabled={!canSave || sheetSave.busy}
              onClick={() => void onMarkRenewed()}
            >
              Mark renewed
            </Button>
          </div>
        ) : null}
        {editing ? (
          <button type="button" data-slot="note-delete" onClick={onDelete}>
            Delete subscription
          </button>
        ) : null}
      </SheetBody>
    </div>
  );
}
