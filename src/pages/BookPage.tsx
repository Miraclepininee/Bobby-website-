import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookingSection } from '../components/BookingSection';
import { PageHeader } from '../components/PageHeader';
import { BUSINESS_INFO } from '../data/business';

export function BookPage() {
  const [searchParams] = useSearchParams();
  const [serviceParam, setServiceParam] = useState<string | undefined>(
    searchParams.get('service') ?? undefined
  );
  const [cityParam, setCityParam] = useState<string | undefined>(
    searchParams.get('city') ?? undefined
  );
  const [ballparkParam, setBallparkParam] = useState<string | undefined>(
    searchParams.get('ballpark') ?? undefined
  );

  const handleClear = useCallback(() => {
    setServiceParam(undefined);
    setCityParam(undefined);
    setBallparkParam(undefined);
  }, []);

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Book Appointment' }]}
        eyebrow="Online Scheduling"
        title="Schedule an on site walkthrough or estimate."
        description={`${BUSINESS_INFO.bookingBanner} Provide your Canadian postal code, property details, and preferred arrival window below.`}
      />

      <BookingSection
        preselectedServiceId={serviceParam}
        preselectedCity={cityParam}
        preselectedBallpark={ballparkParam}
        onPreselectionApplied={handleClear}
        embeddedPage
      />
    </>
  );
}
