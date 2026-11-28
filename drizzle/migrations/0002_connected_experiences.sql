ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS group_id uuid REFERENCES public.groups(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS requirements text,
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancellation_reason text;

ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_status_check;
ALTER TABLE public.events ADD CONSTRAINT events_status_check CHECK (status = ANY (ARRAY['pending','published','cancelled']));
ALTER TABLE public.events ADD CONSTRAINT events_requirements_check CHECK (requirements IS NULL OR char_length(requirements) <= 500);

ALTER TABLE public.event_rsvps
  ADD COLUMN IF NOT EXISTS checked_in_at timestamptz,
  ADD COLUMN IF NOT EXISTS rating smallint,
  ADD COLUMN IF NOT EXISTS feedback text,
  ADD COLUMN IF NOT EXISTS feedback_at timestamptz;
ALTER TABLE public.event_rsvps DROP CONSTRAINT IF EXISTS event_rsvps_status_check;
ALTER TABLE public.event_rsvps ADD CONSTRAINT event_rsvps_status_check CHECK (status = ANY (ARRAY['going','maybe','not_going','waitlisted']));
ALTER TABLE public.event_rsvps ADD CONSTRAINT event_rsvps_rating_check CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);
ALTER TABLE public.event_rsvps ADD CONSTRAINT event_rsvps_feedback_check CHECK (feedback IS NULL OR char_length(feedback) <= 1000);

CREATE POLICY "Managers update RSVPs for check-in" ON public.event_rsvps
  FOR UPDATE TO authenticated
  USING (public.is_manager_of_building(building_id))
  WITH CHECK (public.is_manager_of_building(building_id));

-- Capacity, check-in and feedback guard
CREATE OR REPLACE FUNCTION public.guard_event_rsvp()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ev public.events%ROWTYPE; taken int; mgr boolean;
BEGIN
  SELECT * INTO ev FROM public.events WHERE id = NEW.event_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Experience not found'; END IF;
  mgr := public.is_manager_of_building(NEW.building_id);
  IF NEW.building_id <> ev.building_id THEN RAISE EXCEPTION 'Experience belongs to another property'; END IF;

  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    IF ev.status <> 'published' AND NEW.status IN ('going','waitlisted','maybe') THEN
      RAISE EXCEPTION 'This experience is not open for registration';
    END IF;
    IF NEW.status IN ('going','waitlisted') AND ev.starts_at < now() THEN
      RAISE EXCEPTION 'Registration has closed for this experience';
    END IF;
    IF NEW.status = 'going' AND ev.capacity IS NOT NULL THEN
      SELECT count(*) INTO taken FROM public.event_rsvps
        WHERE event_id = NEW.event_id AND status = 'going' AND id <> NEW.id;
      IF taken >= ev.capacity THEN NEW.status := 'waitlisted'; END IF;
    END IF;
  END IF;

  IF NOT mgr THEN
    IF TG_OP = 'INSERT' THEN
      NEW.checked_in_at := NULL; NEW.rating := NULL; NEW.feedback := NULL; NEW.feedback_at := NULL;
    ELSE
      IF NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at THEN
        RAISE EXCEPTION 'Only property management can check residents in';
      END IF;
      IF (NEW.rating IS DISTINCT FROM OLD.rating OR NEW.feedback IS DISTINCT FROM OLD.feedback) THEN
        IF ev.starts_at > now() OR OLD.status <> 'going' THEN
          RAISE EXCEPTION 'Feedback opens once the experience begins';
        END IF;
        NEW.feedback_at := now();
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_event_rsvp ON public.event_rsvps;
CREATE TRIGGER guard_event_rsvp BEFORE INSERT OR UPDATE ON public.event_rsvps
  FOR EACH ROW EXECUTE FUNCTION public.guard_event_rsvp();

-- Promote the waitlist when a seat opens
CREATE OR REPLACE FUNCTION public.promote_event_waitlist()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ev public.events%ROWTYPE; taken int; nxt public.event_rsvps%ROWTYPE;
BEGIN
  IF TG_OP = 'UPDATE' AND NOT (OLD.status = 'going' AND NEW.status <> 'going') THEN RETURN NULL; END IF;
  IF TG_OP = 'DELETE' AND OLD.status <> 'going' THEN RETURN NULL; END IF;
  SELECT * INTO ev FROM public.events WHERE id = OLD.event_id FOR UPDATE;
  IF NOT FOUND OR ev.status <> 'published' OR ev.starts_at < now() THEN RETURN NULL; END IF;
  SELECT count(*) INTO taken FROM public.event_rsvps WHERE event_id = ev.id AND status = 'going';
  IF ev.capacity IS NOT NULL AND taken >= ev.capacity THEN RETURN NULL; END IF;
  SELECT * INTO nxt FROM public.event_rsvps WHERE event_id = ev.id AND status = 'waitlisted'
    ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN RETURN NULL; END IF;
  UPDATE public.event_rsvps SET status = 'going', updated_at = now() WHERE id = nxt.id;
  INSERT INTO public.notifications (building_id, recipient_id, message)
    VALUES (ev.building_id, nxt.profile_id, 'A spot opened up — you''re now registered for ' || ev.title || '.');
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS promote_event_waitlist ON public.event_rsvps;
CREATE TRIGGER promote_event_waitlist AFTER UPDATE OR DELETE ON public.event_rsvps
  FOR EACH ROW EXECUTE FUNCTION public.promote_event_waitlist();

-- Notify registrants of cancellation or rescheduling
CREATE OR REPLACE FUNCTION public.notify_event_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE msg text;
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status <> 'cancelled' THEN
    NEW.cancelled_at := coalesce(NEW.cancelled_at, now());
    msg := NEW.title || ' has been cancelled.' || coalesce(' ' || NEW.cancellation_reason, '');
  ELSIF NEW.starts_at IS DISTINCT FROM OLD.starts_at AND NEW.status = 'published' THEN
    msg := NEW.title || ' has a new time: ' || to_char(NEW.starts_at AT TIME ZONE 'UTC', 'Mon DD, HH24:MI') || ' UTC.';
  END IF;
  IF msg IS NOT NULL THEN
    INSERT INTO public.notifications (building_id, recipient_id, message)
      SELECT NEW.building_id, r.profile_id, msg FROM public.event_rsvps r
      WHERE r.event_id = NEW.id AND r.status IN ('going','waitlisted','maybe');
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS notify_event_change ON public.events;
CREATE TRIGGER notify_event_change BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.notify_event_change();

REVOKE EXECUTE ON FUNCTION public.guard_event_rsvp(), public.promote_event_waitlist(), public.notify_event_change() FROM public, anon, authenticated;