import type { StorageAdapter } from '@src/data/storage/storage-adapter';
import { AccountRepository } from '@src/data/repositories/account-repository';
import { AppointmentRepository } from '@src/data/repositories/appointment-repository';
import { LocationRepository } from '@src/data/repositories/location-repository';
import { PreferencesRepository } from '@src/data/repositories/preferences-repository';
import { ReviewRepository } from '@src/data/repositories/review-repository';
import { SavedStylistRepository } from '@src/data/repositories/saved-stylist-repository';
import { StylistRepository } from '@src/data/repositories/stylist-repository';
import { seedAppointments } from '@src/data/seed/appointments';
import { SERVICES } from '@src/data/seed/services';
import { STYLISTS } from '@src/data/seed/stylists';
import type { Clock } from '@src/domain/clock';
import {
  DEFAULT_FLAGS,
  applyFeatureFlags,
  offeredServiceIds,
  offeredSpecialtyAreas,
} from '@src/domain/features/feature-flags';
import type { FeatureFlags } from '@src/domain/features/feature-flags';
import type { SpecialtyArea } from '@src/domain/models/specialty';
import type { Stylist } from '@src/domain/models/stylist';
import type { ServiceCatalog, ServiceId } from '@src/domain/models/service';
import { AppointmentAwareAvailability } from '@src/domain/scheduling/appointment-aware-availability';
import type { AvailabilityStrategy } from '@src/domain/scheduling/availability';
import { SALON_HOURS } from '@src/domain/scheduling/salon-hours';
import { SeededAvailability } from '@src/domain/scheduling/seeded-availability';

export interface Services {
  readonly clock: Clock;
  /** Every service, including ones switched off, so old visits can still be named. */
  readonly catalog: ServiceCatalog;
  readonly flags: FeatureFlags;
  /** The services she can pick right now, in catalog order. */
  readonly offeredServiceIds: readonly ServiceId[];
  /** The specialty filters worth showing right now. */
  readonly offeredAreas: readonly SpecialtyArea[];
  readonly stylists: StylistRepository;
  readonly appointments: AppointmentRepository;
  readonly saved: SavedStylistRepository;
  readonly reviews: ReviewRepository;
  readonly preferences: PreferencesRepository;
  readonly location: LocationRepository;
  readonly accounts: AccountRepository;
  /**
   * Availability = sample openings, minus anything the client has booked.
   * When rescheduling, pass the appointment's id so its own slot counts as free.
   */
  availabilityFor(ignoreAppointmentId?: string): AvailabilityStrategy;
}

/**
 * The composition root for data: builds every repository over one storage and one clock.
 * `stylists` is the sample roster; tests pass their own to exercise cases the sample data lacks.
 * `flags` switch built features on or off (men's services are off unless asked for).
 */
export function createServices(
  storage: StorageAdapter,
  clock: Clock,
  stylists: readonly Stylist[] = STYLISTS,
  flags: FeatureFlags = DEFAULT_FLAGS,
): Services {
  const appointments = new AppointmentRepository(storage, clock, seedAppointments(clock));
  const saved = new SavedStylistRepository(storage);
  const accounts = new AccountRepository(storage, clock);
  // Saves belong to accounts: whoever signs in first on this device inherits any older device saves.
  const adopt = () => {
    const current = accounts.current();
    if (current) saved.adoptDeviceSaves(current.id);
  };
  adopt();
  accounts.subscribe(adopt);
  const sample = new SeededAvailability();

  return {
    clock,
    catalog: SERVICES,
    flags,
    offeredServiceIds: offeredServiceIds(flags),
    offeredAreas: offeredSpecialtyAreas(flags),
    stylists: new StylistRepository(applyFeatureFlags(stylists, flags)),
    appointments,
    saved,
    reviews: new ReviewRepository(storage, clock),
    preferences: new PreferencesRepository(storage),
    location: new LocationRepository(storage),
    accounts,
    availabilityFor: (ignoreAppointmentId) =>
      new AppointmentAwareAvailability(
        sample,
        (stylistId, date) =>
          appointments.listOn(stylistId, date).filter((a) => a.id !== ignoreAppointmentId),
        SALON_HOURS.step,
      ),
  };
}
