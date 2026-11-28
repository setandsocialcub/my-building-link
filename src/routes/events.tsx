import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ResidentPageShell } from "@/components/ResidentPageShell";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, ChevronDown, ChevronUp, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { FeatureGate } from "@/components/FeatureGate";
import { useBranding } from "@/components/BrandingProvider";
import { brandingValue } from "@/lib/branding";
import { BrandedSectionIntro } from "@/components/BrandedSectionIntro";
import { Link } from "@tanstack/react-router";
import { EXPERIENCE_CATEGORIES, registrationOutcome, seatsLeft } from "@/lib/experiences";

export const Route = createFileRoute("/events")({
  head: () => pageMetadata("Community experiences", "Discover upcoming experiences and manage your community registrations."),
  component: () => (
    <FeatureGate feature="enable_experiences" featureLabel="Experiences">
      <EventsPage />
    </FeatureGate>
  ),
});

type EventRow = {
  id: string;
  building_id: string;
  created_by: string;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
  capacity: number | null;
  cover_emoji: string;
  status: "pending" | "published" | "cancelled";
  category: string | null;
  image_url: string | null;
  group_id: string | null;
  requirements: string | null;
  cancellation_reason: string | null;
};

type RsvpStatus = "going" | "maybe" | "not_going" | "waitlisted";

type RsvpRow = {
  id: string;
  event_id: string;
  profile_id: string;
  status: RsvpStatus;
  checked_in_at: string | null;
  rating: number | null;
  feedback: string | null;
};
const RSVP_COLS = "id, event_id, profile_id, status, checked_in_at, rating, feedback";

const COVER_EMOJIS = ["🏢", "🎉", "🍕", "🎬", "🧘", "🏋️", "🐶", "🎨"];

function formatWhen(iso: string) {
  const d = new Date(iso);
  return format(d, "EEEE, MMM d · p");
}

function EventsPage() {
  const navigate = useNavigate();
  const { branding } = useBranding();
  const community = brandingValue(branding, "community_name");
  const [loading, setLoading] = useState(true);
  const [meId, setMeId] = useState<string | null>(null);
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [isManager, setIsManager] = useState(false);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [showPast, setShowPast] = useState(false);

  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState("19:00");
  const [capacity, setCapacity] = useState("");
  const [emoji, setEmoji] = useState(COVER_EMOJIS[0]);
  const [category, setCategory] = useState<string>("");
  const [imageUrl, setImageUrl] = useState("");
  const [requirements, setRequirements] = useState("");
  const [groupId, setGroupId] = useState("");
  const [circles, setCircles] = useState<{ id: string; name: string; emoji: string | null }[]>([]);
  const [filter, setFilter] = useState<string>("All");

  const loadAll = async (meProfileId: string, bId: string) => {
    const [{ data: evs }, { data: rs }, { data: gs }] = await Promise.all([
      supabase
        .from("events")
        .select(
          "id, building_id, created_by, title, description, location, starts_at, capacity, cover_emoji, status, category, image_url, group_id, requirements, cancellation_reason",
        )
        .eq("building_id", bId)
        .order("starts_at", { ascending: true }),
      supabase
        .from("event_rsvps")
        .select(RSVP_COLS)
        .eq("building_id", bId),
      supabase
        .from("groups")
        .select("id, name, emoji")
        .eq("building_id", bId)
        .is("archived_at", null)
        .order("name"),
    ]);
    setCircles((gs ?? []) as { id: string; name: string; emoji: string | null }[]);
    setEvents(((evs ?? []) as EventRow[]));
    setRsvps(((rs ?? []) as RsvpRow[]));
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        navigate({ to: "/resident-access" });
        return;
      }
      const { data: profileRows } = await supabase
        .from("resident_profiles")
        .select("id, building_id")
        .eq("user_id", auth.user.id)
        .limit(1);
      if (!profileRows || profileRows.length === 0) {
        toast.error("Join a building first.");
        navigate({ to: "/resident-access" });
        return;
      }
      const me = profileRows[0];
      const { data: mgr } = await supabase
        .from("property_managers")
        .select("id")
        .eq("user_id", auth.user.id)
        .eq("building_id", me.building_id)
        .maybeSingle();

      if (cancelled) return;
      setMeId(me.id);
      setBuildingId(me.building_id);
      setIsManager(!!mgr);
      await loadAll(me.id, me.building_id);
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const now = Date.now();
  const upcoming = useMemo(
    () =>
      events.filter(
        (e) =>
          new Date(e.starts_at).getTime() >= now &&
          (filter === "All" || e.category === filter),
      ),
    [events, now, filter],
  );
  const past = useMemo(
    () =>
      events
        .filter((e) => new Date(e.starts_at).getTime() < now)
        .sort((a, b) => (a.starts_at < b.starts_at ? 1 : -1)),
    [events, now],
  );

  const rsvpFor = (eventId: string) =>
    rsvps.find((r) => r.event_id === eventId && r.profile_id === meId) ?? null;

  const goingCount = (eventId: string) =>
    rsvps.filter((r) => r.event_id === eventId && r.status === "going").length;

  const handleRsvp = async (event: EventRow, status: RsvpStatus) => {
    if (!meId || !buildingId) return;
    const existing = rsvpFor(event.id);

    if (existing && existing.status === status) {
      // Toggle off
      const { error } = await supabase.from("event_rsvps").delete().eq("id", existing.id);
      if (error) {
        toast.error("Could not update RSVP.");
        return;
      }
      setRsvps((prev) => prev.filter((r) => r.id !== existing.id));
      return;
    }

    if (existing) {
      const { data, error } = await supabase
        .from("event_rsvps")
        .update({ status })
        .eq("id", existing.id)
        .select(RSVP_COLS)
        .single();
      if (error || !data) {
        toast.error("Could not update RSVP.");
        return;
      }
      setRsvps((prev) =>
        prev.map((r) => (r.id === existing.id ? (data as RsvpRow) : r)),
      );
    } else {
      const { data, error } = await supabase
        .from("event_rsvps")
        .insert({
          event_id: event.id,
          profile_id: meId,
          building_id: buildingId,
          status,
        })
        .select(RSVP_COLS)
        .single();
      if (error || !data) {
        toast.error(error?.message ?? "Could not register.");
        return;
      }
      setRsvps((prev) => [...prev, data as RsvpRow]);
      if ((data as RsvpRow).status === "waitlisted") {
        toast.message("This experience is full — you're on the waitlist. We'll notify you if a spot opens.");
      } else if (status === "going") {
        toast.success("You're registered.");
      }
    }
    // Refresh so waitlist promotions are reflected.
    await loadAll(meId, buildingId);
  };

  const cancelRegistration = async (event: EventRow) => {
    const existing = rsvpFor(event.id);
    if (!existing || !meId || !buildingId) return;
    const { error } = await supabase.from("event_rsvps").delete().eq("id", existing.id);
    if (error) {
      toast.error("Could not cancel your registration.");
      return;
    }
    toast.success("Registration cancelled.");
    await loadAll(meId, buildingId);
  };

  const submitFeedback = async (event: EventRow, rating: number, text: string) => {
    const existing = rsvpFor(event.id);
    if (!existing || !meId || !buildingId) return;
    const { error } = await supabase
      .from("event_rsvps")
      .update({ rating, feedback: text.trim() || null })
      .eq("id", existing.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Thank you for your feedback.");
    await loadAll(meId, buildingId);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setLocation("");
    setDate(undefined);
    setTime("19:00");
    setCapacity("");
    setEmoji(COVER_EMOJIS[0]);
    setCategory("");
    setImageUrl("");
    setRequirements("");
    setGroupId("");
  };

  const handleCreate = async () => {
    if (!meId || !buildingId) return;
    if (!title.trim() || !date) {
      toast.error("Title and date are required.");
      return;
    }
    const [hh, mm] = time.split(":").map((n) => parseInt(n, 10));
    const starts = new Date(date);
    starts.setHours(hh || 0, mm || 0, 0, 0);

    if (imageUrl.trim() && !/^https:\/\//.test(imageUrl.trim())) {
      toast.error("Image link must start with https://");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("events").insert({
      building_id: buildingId,
      created_by: meId,
      title: title.trim(),
      description: description.trim() || null,
      location: location.trim() || null,
      starts_at: starts.toISOString(),
      capacity: capacity ? parseInt(capacity, 10) : null,
      cover_emoji: emoji,
      category: category || null,
      image_url: imageUrl.trim() || null,
      requirements: requirements.trim() || null,
      group_id: groupId || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(
      isManager ? "Event published." : "Your suggestion was submitted.",
    );
    setOpen(false);
    resetForm();
    await loadAll(meId, buildingId);
  };

  return (
    <ResidentPageShell title="Experiences" subtitle={`Gatherings in ${community}`}>
      <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-foreground">
            Experiences
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gatherings, tastings, and moments happening in {community}.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Host an Experience
        </Button>
      </header>

      <BrandedSectionIntro
        eyebrow="Experiences"
        title={`What's happening at ${community}`}
        description={`Dinners, tastings, classes, and quiet moments hosted by ${community} and its residents. Reserve your spot or host one of your own.`}
      />

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {["All", ...EXPERIENCE_CATEGORIES].map((c) => (
          <Button
            key={c}
            size="sm"
            variant={filter === c ? "default" : "outline"}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : (
        <>
          {upcoming.length === 0 ? (
            <div className="mt-6 rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No upcoming experiences at {community} yet. Be the first to host one.
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {upcoming.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  myRsvp={rsvpFor(ev.id)?.status ?? null}
                  myRsvpRow={rsvpFor(ev.id)}
                  goingCount={goingCount(ev.id)}
                  circle={circles.find((c) => c.id === ev.group_id) ?? null}
                  onRsvp={(s) => handleRsvp(ev, s)}
                  onCancel={() => cancelRegistration(ev)}
                  onFeedback={(r, t) => submitFeedback(ev, r, t)}
                />
              ))}
            </ul>
          )}

          {past.length > 0 && (
            <section className="mt-10">
              <button
                onClick={() => setShowPast((s) => !s)}
                className="flex w-full items-center justify-between rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground"
              >
                <span>Past events ({past.length})</span>
                {showPast ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showPast && (
                <ul className="mt-4 space-y-4">
                  {past.map((ev) => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      myRsvp={rsvpFor(ev.id)?.status ?? null}
                      myRsvpRow={rsvpFor(ev.id)}
                      goingCount={goingCount(ev.id)}
                      circle={circles.find((c) => c.id === ev.group_id) ?? null}
                      onRsvp={(s) => handleRsvp(ev, s)}
                      onCancel={() => cancelRegistration(ev)}
                      onFeedback={(r, t) => submitFeedback(ev, r, t)}
                      past
                    />
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create event</DialogTitle>
          </DialogHeader>

          {!isManager && (
            <p className="rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              Your event suggestion will be reviewed by the property manager
              before publishing.
            </p>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Cover
              </label>
              <div className="flex flex-wrap gap-2">
                {COVER_EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setEmoji(e)}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-lg border text-xl",
                      emoji === e
                        ? "border-primary bg-accent/40"
                        : "border-border bg-card",
                    )}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-category" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Category
                </label>
                <select
                  id="exp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">Choose a category</option>
                  {EXPERIENCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="exp-circle" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Related Circle (optional)
                </label>
                <select
                  id="exp-circle"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">None</option>
                  {circles.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji ? `${c.emoji} ` : ""}{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="exp-image" className="mb-1 block text-xs font-medium text-muted-foreground">
                Image link (optional)
              </label>
              <Input id="exp-image" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" />
            </div>

            <div>
              <label htmlFor="exp-req" className="mb-1 block text-xs font-medium text-muted-foreground">
                Who can join / what's required (optional)
              </label>
              <Input id="exp-req" value={requirements} onChange={(e) => setRequirements(e.target.value)} maxLength={500} placeholder="Ages 21+, bring a yoga mat" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Rooftop pizza night"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Description
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="What to expect, what to bring…"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Location
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={200}
                placeholder="Rooftop"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Time
                </label>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Capacity (optional)
              </label>
              <Input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="e.g. 20"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isManager ? (
                "Publish"
              ) : (
                "Submit"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </ResidentPageShell>
  );
}

function EventCard({
  event,
  myRsvp,
  myRsvpRow,
  goingCount,
  circle,
  onRsvp,
  onCancel,
  onFeedback,
  past = false,
}: {
  event: EventRow;
  myRsvp: RsvpStatus | null;
  myRsvpRow: RsvpRow | null;
  goingCount: number;
  circle: { id: string; name: string; emoji: string | null } | null;
  onRsvp: (status: RsvpStatus) => void;
  onCancel: () => void;
  onFeedback: (rating: number, text: string) => void;
  past?: boolean;
}) {
  const [rating, setRating] = useState(myRsvpRow?.rating ?? 0);
  const [text, setText] = useState(myRsvpRow?.feedback ?? "");
  const statusLabel: Record<RsvpStatus, string> = {
    going: "Registered",
    maybe: "Interested",
    not_going: "Not going",
    waitlisted: "Waitlisted",
  };
  const cancelled = event.status === "cancelled";
  const left = seatsLeft(event.capacity, goingCount);
  const outcome = registrationOutcome(event.capacity, goingCount);
  const registered = myRsvp === "going" || myRsvp === "waitlisted";
  const canReview = past && myRsvp === "going" && !cancelled;

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card">
      {event.image_url && (
        <img src={event.image_url} alt="" loading="lazy" className="aspect-[16/7] w-full object-cover" />
      )}
      <div className="flex items-center gap-4 border-b border-border bg-muted/30 p-5">
        {!event.image_url && (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-background text-3xl">
            {event.cover_emoji}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {event.category && (
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{event.category}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold text-foreground">{event.title}</h3>
            {event.status === "pending" && <Badge variant="outline">Pending review</Badge>}
            {cancelled && <Badge variant="destructive">Cancelled</Badge>}
            {myRsvp && !cancelled && <Badge variant="secondary">{statusLabel[myRsvp]}</Badge>}
            {myRsvpRow?.checked_in_at && <Badge variant="outline">Checked in</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{formatWhen(event.starts_at)}</p>
          {event.location && <p className="text-sm text-muted-foreground">{event.location}</p>}
        </div>
      </div>
      <div className="space-y-4 p-5">
        {cancelled && event.cancellation_reason && (
          <p className="text-sm text-destructive">{event.cancellation_reason}</p>
        )}
        {event.description && (
          <p className="whitespace-pre-wrap text-sm text-foreground">{event.description}</p>
        )}
        {event.requirements && (
          <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Requirements:</span> {event.requirements}</p>
        )}
        {circle && (
          <Link to="/groups" className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">
            Related Circle: {circle.emoji ? `${circle.emoji} ` : ""}{circle.name}
          </Link>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {goingCount} registered
            {left !== null ? ` · ${left === 0 ? "Full — waitlist open" : `${left} spots left`}` : ""}
          </p>
          {!past && !cancelled && event.status === "published" && (
            <div className="flex flex-wrap gap-2">
              {registered ? (
                <Button size="sm" variant="outline" onClick={onCancel}>
                  {myRsvp === "waitlisted" ? "Leave waitlist" : "Cancel registration"}
                </Button>
              ) : (
                <>
                  <Button size="sm" onClick={() => onRsvp("going")}>
                    {outcome === "waitlisted" ? "Join waitlist" : "Register"}
                  </Button>
                  <Button size="sm" variant={myRsvp === "maybe" ? "default" : "outline"} onClick={() => onRsvp("maybe")}>
                    Interested
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
        {canReview && (
          <div className="space-y-2 rounded-lg border border-border p-4">
            <p className="text-sm font-medium text-foreground">How was it?</p>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} of 5`}
                  onClick={() => setRating(n)}
                  className={cn("text-2xl", n <= rating ? "text-primary" : "text-muted-foreground/40")}
                >
                  ★
                </button>
              ))}
            </div>
            <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="Share anything the team should know (optional)" />
            <Button size="sm" disabled={rating === 0} onClick={() => onFeedback(rating, text)}>
              {myRsvpRow?.rating ? "Update feedback" : "Send feedback"}
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}
