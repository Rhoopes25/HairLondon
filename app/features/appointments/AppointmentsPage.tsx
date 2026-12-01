import { useMemo, useState } from 'react';
import { groupAppointments } from '@src/domain/booking/appointments';
import type { Appointment, AppointmentPhase } from '@src/domain/models/appointment';
import { useDocumentTitle } from '@app/hooks/usePageBehavior';
import { useAppointments, useServices } from '@app/services';
import { BookNowBar, EmptyNote, LinkButton, PageIntro, Section, TextButton } from '@app/ui';
import { AppointmentCard } from './AppointmentCard';
import styles from './AppointmentsPage.module.css';

/** How many past or cancelled visits show before "Show all", so a long history stays short. */
const SHOWN_AT_FIRST = 3;

const KIND: Record<AppointmentPhase, string> = {
  upcoming: 'upcoming',
  past: 'past',
  cancelled: 'cancelled',
};

function visits(count: number, phase: AppointmentPhase): string {
  return `${count} ${KIND[phase]} ${count === 1 ? 'visit' : 'visits'}`;
}

/**
 * One group of visits. A history grows every visit, so it opens with the newest few (or, for
 * cancelled ones she rarely needs, none) and one quiet button shows the rest.
 */
function List({
  appointments,
  phase,
  shownAtFirst = appointments.length,
}: {
  appointments: readonly Appointment[];
  phase: AppointmentPhase;
  shownAtFirst?: number;
}) {
  const [showAll, setShowAll] = useState(false);
  const hidden = appointments.length - shownAtFirst;
  const shown = showAll || hidden <= 0 ? appointments : appointments.slice(0, shownAtFirst);

  return (
    <>
      {shown.length ? (
        <div className={styles.list}>
          {shown.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} phase={phase} />
          ))}
        </div>
      ) : null}
      {hidden > 0 ? (
        <div className={styles.more}>
          <TextButton aria-expanded={showAll} onClick={() => setShowAll((open) => !open)}>
            {showAll
              ? 'Show fewer'
              : shownAtFirst === 0
                ? `Show ${visits(appointments.length, phase)}`
                : `Show all ${visits(appointments.length, phase)}`}
          </TextButton>
        </div>
      ) : null}
    </>
  );
}

export function AppointmentsPage() {
  useDocumentTitle('My appointments');
  const { clock } = useServices();
  const appointments = useAppointments();
  const grouped = useMemo(() => groupAppointments(appointments, clock), [appointments, clock]);

  return (
    <>
      <PageIntro action={<BookNowBar to="/book" inIntro />} title="My appointments">
        Your upcoming and past visits.
      </PageIntro>

      <div className={styles.columns}>
        <Section title="Upcoming">
          {grouped.upcoming.length ? (
            <List appointments={grouped.upcoming} phase="upcoming" />
          ) : (
            <>
              <EmptyNote>You don&rsquo;t have anything booked yet.</EmptyNote>
              <div className={styles.cta}>
                <LinkButton to="/book">Find a stylist</LinkButton>
              </div>
            </>
          )}
        </Section>

        {grouped.past.length ? (
          <Section title="Past visits">
            <List appointments={grouped.past} phase="past" shownAtFirst={SHOWN_AT_FIRST} />
          </Section>
        ) : null}

        {grouped.cancelled.length ? (
          <Section title="Cancelled">
            <List appointments={grouped.cancelled} phase="cancelled" shownAtFirst={0} />
          </Section>
        ) : null}
      </div>
    </>
  );
}
