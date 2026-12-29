// Friends screen (#526): owner-only invite link creation, pending invites, and friend access control
// (soft Revoke / Restore keeping data, plus irreversible Delete account & data).
// Follows the Agents secondary screen layout (styles/settings-pages.css over secondary.css).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { SecondaryScroll, SecondarySky } from "~/components/shell/secondary-sky";
import { Button, Round } from "~/components/ui/button";
import { Field, Input } from "~/components/ui/field";
import { Notice } from "~/components/ui/notice";
import { Sheet } from "~/components/ui/sheet";
import {
  ListSkeleton,
  LoadErrorState,
  SaveErrorStrip,
  useDelayedLoading,
} from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import {
  createInviteFn,
  deleteFriendFn,
  listFriendsFn,
  revokeInviteFn,
  setFriendStatusFn,
} from "~/data/invite-fns";
import { dayOf } from "~/lib/dates";
import { dayMonth, fmtRecentTime } from "~/lib/format";
import type { CreatedInvite, FriendSummary } from "~/server/invites";

const QUERY = ["friends-overview"] as const;
const COPIED_MS = 2000;

function formatJoined(iso: string): string {
  return `Joined ${dayMonth(dayOf(iso))}`;
}

function formatExpiry(iso: string | null): string {
  if (!iso) return "Single-use link";
  return `Expires ${dayMonth(dayOf(iso))}`;
}

function formatLastSeen(iso: string | null): string {
  return iso ? `Last sign-in ${fmtRecentTime(new Date(iso))}` : "No active sessions";
}

export function FriendsScreen() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: QUERY,
    queryFn: () => listFriendsFn(),
    staleTime: 0,
    retry: false,
  });

  // Invite creation sheet state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [createFailed, setCreateFailed] = useState(false);
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  // Friend detail sheet state
  const [selected, setSelected] = useState<FriendSummary | null>(null);
  const [confirmAction, setConfirmAction] = useState<"revoke" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);

  // Revoking a pending invite inline
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      toast("Could not copy invite link");
    }
  }

  async function submitCreate() {
    if (creating) return;
    setCreating(true);
    setCreateFailed(false);
    try {
      const res = await createInviteFn({
        data: {
          label: label.trim(),
          origin: typeof window !== "undefined" ? window.location.origin : "",
        },
      });
      setCreated(res);
      setCopied(false);
      await qc.invalidateQueries({ queryKey: QUERY });
    } catch (err) {
      console.error(err);
      setCreateFailed(true);
    } finally {
      setCreating(false);
    }
  }

  async function onRevokeInvite(id: string) {
    if (revokingId) return;
    setRevokingId(id);
    try {
      await revokeInviteFn({ data: { id } });
      await qc.invalidateQueries({ queryKey: QUERY });
      toast("Invite link revoked");
    } catch (err) {
      console.error(err);
      toast("Could not revoke invite");
    } finally {
      setRevokingId(null);
    }
  }

  async function onToggleStatus(friend: FriendSummary, nextStatus: "active" | "revoked") {
    if (busy) return;
    setBusy(true);
    setActionFailed(false);
    try {
      await setFriendStatusFn({ data: { userId: friend.id, status: nextStatus } });
      await qc.invalidateQueries({ queryKey: QUERY });
      setSelected(null);
      setConfirmAction(null);
      toast(
        nextStatus === "revoked"
          ? `${friend.name}’s access revoked`
          : `${friend.name}’s access restored`,
      );
    } catch (err) {
      console.error(err);
      setActionFailed(true);
    } finally {
      setBusy(false);
    }
  }

  async function onDeleteFriend(friend: FriendSummary) {
    if (busy) return;
    setBusy(true);
    setActionFailed(false);
    try {
      await deleteFriendFn({ data: { userId: friend.id } });
      await qc.invalidateQueries({ queryKey: QUERY });
      setSelected(null);
      setConfirmAction(null);
      toast(`${friend.name} deleted`);
    } catch (err) {
      console.error(err);
      setActionFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const showSkeleton = useDelayedLoading(query.isPending && !query.data);
  const emptyError = query.isError && !query.data;
  const offlineCached = query.isError && Boolean(query.data);
  const friends = query.data?.friends ?? [];
  const pending = query.data?.pendingInvites ?? [];
  const mailConfigured = query.data?.mailConfigured ?? true;

  return (
    <section aria-label="Friends" data-sec-page="friends">
      <SecondarySky />
      <div data-slot="sec-head">
        <Round asChild aria-label="Back">
          <Link to="/menu" search={{ settings: "1" }}>
            <Icon name="back" size={20} stroke={1.9} />
          </Link>
        </Round>
        <h1>Friends</h1>
      </div>
      <div data-slot="sec-panel">
        <SecondaryScroll>
          {offlineCached ? (
            <Notice
              role="alert"
              icon="cloudOff"
              title="No connection"
              text="Changes will not be saved"
              action={{ label: "Try again", run: () => void query.refetch() }}
            />
          ) : null}
          {emptyError ? (
            <LoadErrorState what="friends" onRetry={() => void query.refetch()} />
          ) : showSkeleton ? (
            <ListSkeleton label="Loading friends" />
          ) : query.data ? (
            <>
              <h2 data-slot="set-heading">Invite by link</h2>
              <div data-slot="set-box">
                <p>
                  Share a personal one-time link. Your friend confirms their email with a 6-digit
                  code and gets their own private Ursa space.
                </p>
                {!mailConfigured ? (
                  <p data-slot="friend-mail-hint">
                    Email delivery is not configured yet. Set <code>RESEND_API_KEY</code> or{" "}
                    <code>SMTP_URL</code> with <code>MAIL_FROM</code> on the server to send sign-in
                    codes.
                  </p>
                ) : null}
                <div data-slot="data-actions">
                  <Button
                    disabled={offlineCached}
                    onClick={() => {
                      setLabel("");
                      setCreated(null);
                      setCreateFailed(false);
                      setCopied(false);
                      setInviteOpen(true);
                    }}
                  >
                    Create invite link
                  </Button>
                </div>
              </div>

              {pending.length > 0 ? (
                <>
                  <h2 data-slot="set-heading">
                    Pending invites<span>{pending.length}</span>
                  </h2>
                  <div data-slot="set-box" data-list="">
                    {pending.map((inv) => (
                      <div key={inv.id} data-slot="friend-pending-row">
                        <span data-slot="agent-row-main">
                          <span data-slot="agent-row-name">{inv.label || "Personal invite"}</span>
                          <small data-slot="agent-row-sub">{formatExpiry(inv.expiresAt)}</small>
                        </span>
                        <button
                          type="button"
                          data-slot="friend-revoke-btn"
                          disabled={offlineCached || revokingId === inv.id}
                          onClick={() => void onRevokeInvite(inv.id)}
                        >
                          {revokingId === inv.id ? "Revoking…" : "Revoke"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}

              <h2 data-slot="set-heading">
                Invited friends<span>{friends.length}</span>
              </h2>
              {friends.length === 0 ? (
                <div data-slot="set-box">
                  <div data-slot="set-box-empty">
                    No friends invited yet. Create a personal link to invite someone.
                  </div>
                </div>
              ) : (
                <div data-slot="set-box" data-list="">
                  {friends.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      data-slot="agent-row"
                      aria-label={`Friend: ${f.name}`}
                      onClick={() => {
                        setConfirmAction(null);
                        setActionFailed(false);
                        setSelected(f);
                      }}
                    >
                      <span data-slot="agent-row-main">
                        <span data-slot="agent-row-head">
                          <span data-slot="agent-row-name">{f.name}</span>
                          <span
                            data-slot="agent-pill"
                            data-write={f.status === "active" ? "" : undefined}
                          >
                            {f.status === "active" ? "Active" : "Revoked"}
                          </span>
                        </span>
                        <small data-slot="agent-row-sub">
                          {f.email} · {formatJoined(f.createdAt)}
                        </small>
                      </span>
                      <Icon
                        name="chevronRight"
                        size={16}
                        stroke={1.8}
                        className="flex-none text-ink3"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </SecondaryScroll>
      </div>

      {/* Create invite link sheet */}
      <Sheet
        open={inviteOpen}
        onOpenChange={(open) => {
          if (!open && !creating) {
            setInviteOpen(false);
            setCreated(null);
          }
        }}
        title={created ? "Invite link ready" : "Create invite link"}
      >
        {created ? (
          <div data-slot="friend-sheet">
            <p data-slot="agent-sub">
              Send this personal one-time link{created.label ? ` to ${created.label}` : ""}. It
              works once and expires in 14 days.
            </p>
            <div data-slot="agent-url">
              <code data-testid="invite-url">{created.url}</code>
              <button
                type="button"
                data-slot="agent-copy"
                onClick={() => void copyUrl(created.url)}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div data-slot="sheet-stack">
              <Button variant="ghost" onClick={() => setInviteOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form
            data-slot="friend-sheet"
            onSubmit={(e) => {
              e.preventDefault();
              void submitCreate();
            }}
          >
            {createFailed ? (
              <SaveErrorStrip text="Could not create invite link. Try again." />
            ) : null}
            <Field label="Name or note (optional)">
              <Input
                maxLength={80}
                placeholder="e.g. Anna"
                value={label}
                disabled={creating}
                onChange={(e) => setLabel(e.target.value)}
              />
            </Field>
            <div data-slot="sheet-stack">
              <Button type="submit" disabled={creating || offlineCached}>
                {creating ? "Creating…" : "Create link"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={creating}
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Sheet>

      {/* Friend detail sheet */}
      <Sheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !busy) {
            setSelected(null);
            setConfirmAction(null);
            setActionFailed(false);
          }
        }}
        title={selected?.name ?? "Friend"}
      >
        {selected ? (
          <div data-slot="agent-detail">
            {actionFailed ? <SaveErrorStrip text="Action failed. Try again." /> : null}
            <p data-slot="agent-sub">
              {selected.email} · {selected.status === "active" ? "Active" : "Access revoked"}
            </p>
            <p data-slot="friend-meta">
              {formatJoined(selected.createdAt)} · {formatLastSeen(selected.lastSessionAt)}
            </p>
            <div data-slot="agent-perms">
              <div>
                <Icon name="check" size={15} stroke={2.2} />
                <span>
                  Private Ursa space with own tasks, habits, projects, shopping &amp; notes
                </span>
              </div>
              <div>
                <Icon name="check" size={15} stroke={2.2} />
                <span>Own JSON backups in Data &amp; backups</span>
              </div>
              <div data-blocked="">
                <Icon name="minus" size={15} stroke={2.2} />
                <span>Cannot view your records, connect agents, or invite others</span>
              </div>
            </div>

            {confirmAction === "revoke" ? (
              <div data-slot="sheet-stack">
                <p data-slot="agent-note">
                  Signs {selected.name} out immediately. Their records stay saved so you can restore
                  access later.
                </p>
                <Button
                  variant="danger"
                  disabled={busy || offlineCached}
                  onClick={() => void onToggleStatus(selected, "revoked")}
                >
                  {busy ? "Revoking…" : "Confirm revoke — sign out now"}
                </Button>
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setConfirmAction(null);
                    setActionFailed(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : confirmAction === "delete" ? (
              <div data-slot="sheet-stack">
                <p data-slot="friend-danger-note">
                  Permanently erases all of {selected.name}’s records, settings, and account. This
                  cannot be undone, and they will need a new invite link to return.
                </p>
                <Button
                  variant="danger"
                  disabled={busy || offlineCached}
                  onClick={() => void onDeleteFriend(selected)}
                >
                  {busy ? "Deleting…" : "Confirm delete — erase permanently"}
                </Button>
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setConfirmAction(null);
                    setActionFailed(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div data-slot="sheet-stack">
                {selected.status === "active" ? (
                  <Button
                    variant="ghost"
                    disabled={offlineCached}
                    onClick={() => setConfirmAction("revoke")}
                  >
                    Revoke access
                  </Button>
                ) : (
                  <Button
                    disabled={busy || offlineCached}
                    onClick={() => void onToggleStatus(selected, "active")}
                  >
                    {busy ? "Restoring…" : "Restore access"}
                  </Button>
                )}
                <Button
                  variant="danger"
                  disabled={offlineCached}
                  onClick={() => setConfirmAction("delete")}
                >
                  Delete account &amp; data
                </Button>
                <Button variant="ghost" onClick={() => setSelected(null)}>
                  Done
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </Sheet>
    </section>
  );
}
