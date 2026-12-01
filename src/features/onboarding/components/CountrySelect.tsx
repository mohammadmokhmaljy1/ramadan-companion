import { useState } from 'react';
import { Check, ChevronsUpDown, MapPin, LocateFixed } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { OnboardingFormValues } from '@/features/onboarding/components/OnboardingStepper';
import { countries } from '@/shared/lib/countries';
import { Button } from '@/shared/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';

interface ReverseGeocodingResponse {
  countryCode?: string;
}

export default function CountrySelect() {
  const { i18n } = useTranslation();
  const {
    watch,
    setValue,
    register,
    formState: { errors },
  } = useFormContext<OnboardingFormValues>();

  const [open, setOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const selectedCountry = watch('country');
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const selectedCountryData = countries.find((country) => country.code === selectedCountry);

  const countryLabel = selectedCountryData
    ? isArabic
      ? selectedCountryData.nameAr
      : selectedCountryData.nameEn
    : isArabic
      ? 'اختر الدولة'
      : 'Select country';

  async function handleUseMyLocation() {
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError(
        isArabic ? 'المتصفح لا يدعم تحديد الموقع.' : 'Your browser does not support geolocation.',
      );
      return;
    }

    setIsLocating(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const { latitude, longitude } = position.coords;

      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        localityLanguage: isArabic ? 'ar' : 'en',
      });

      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?${params.toString()}`,
      );

      if (!response.ok) {
        throw new Error('REVERSE_GEOCODING_FAILED');
      }

      const result = (await response.json()) as ReverseGeocodingResponse;
      const countryCode = result.countryCode?.toUpperCase();

      const matchedCountry = countries.find((country) => country.code === countryCode);

      if (!matchedCountry) {
        throw new Error('COUNTRY_NOT_SUPPORTED');
      }

      setValue('country', matchedCountry.code, {
        shouldDirty: true,
        shouldValidate: true,
      });

      if (matchedCountry.code !== selectedCountry) {
        setValue('city', '', {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'COUNTRY_NOT_SUPPORTED') {
        setLocationError(
          isArabic
            ? 'الدولة المكتشفة غير متوفرة ضمن القائمة.'
            : 'The detected country is not available in the country list.',
        );
      } else if (error instanceof Error && error.message === 'REVERSE_GEOCODING_FAILED') {
        setLocationError(
          isArabic
            ? 'تعذّر تحديد الدولة. حاول مرة أخرى.'
            : 'Unable to detect your country. Please try again.',
        );
      } else if (error instanceof GeolocationPositionError) {
        const message =
          error.code === error.PERMISSION_DENIED
            ? isArabic
              ? 'لم يتم السماح بالوصول إلى الموقع.'
              : 'Location permission was denied.'
            : error.code === error.TIMEOUT
              ? isArabic
                ? 'انتهت مهلة تحديد الموقع. حاول مرة أخرى.'
                : 'Location request timed out. Please try again.'
              : isArabic
                ? 'تعذّر الحصول على موقعك.'
                : 'Unable to retrieve your location.';

        setLocationError(message);
      } else {
        setLocationError(
          isArabic
            ? 'حدث خطأ أثناء تحديد الدولة. حاول مرة أخرى.'
            : 'Something went wrong while detecting your country. Please try again.',
        );
      }
    } finally {
      setIsLocating(false);
    }
  }

  return (
    <div className="w-full space-y-2">
      <label htmlFor="country" className="block text-sm text-[#afc3ba]">
        {isArabic ? 'الدولة' : 'Country'}
      </label>

      <input
        type="hidden"
        {...register('country', {
          required: isArabic ? 'الدولة مطلوبة' : 'Country is required',
        })}
      />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="country"
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={Boolean(errors.country)}
            className="h-12 w-full justify-between rounded-xl border border-[#21463c] bg-[#0c2520] px-4 font-normal text-[#f4efe1] hover:bg-[#11372e] hover:text-[#f4efe1]"
          >
            <span className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-[#afc3ba]" />
              <span>{countryLabel}</span>
            </span>

            <ChevronsUpDown className="size-4 shrink-0 text-[#6f8c81]" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[--radix-popover-trigger-width] border-[#21463c] bg-[#11302a] p-0 text-[#f4efe1]"
          align="start"
        >
          <Command className="bg-transparent text-[#f4efe1]">
            <CommandInput
              placeholder={isArabic ? 'ابحث عن دولة...' : 'Search country...'}
              className="border-[#21463c] text-[#f4efe1] placeholder:text-[#6f8c81]"
            />

            <CommandList>
              <CommandEmpty className="text-[#afc3ba]">
                {isArabic ? 'لم يتم العثور على دولة.' : 'No country found.'}
              </CommandEmpty>

              <CommandGroup>
                {countries.map((country) => {
                  const countryName = isArabic ? country.nameAr : country.nameEn;

                  return (
                    <CommandItem
                      key={country.code}
                      value={`${country.nameAr} ${country.nameEn} ${country.code}`}
                      onSelect={() => {
                        setValue('country', country.code, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });

                        setValue('city', '', {
                          shouldDirty: true,
                          shouldValidate: false,
                        });

                        setOpen(false);
                      }}
                      className="text-[#f4efe1] aria-selected:bg-[#173b33] aria-selected:text-[#f4efe1]"
                    >
                      <Check
                        className={`size-4 ${
                          selectedCountry === country.code ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      <span>{countryName}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <button
        type="button"
        onClick={() => void handleUseMyLocation()}
        disabled={isLocating}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6CC4A1] transition-colors hover:text-[#8bd9b8] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LocateFixed className="size-4" />
        {isLocating
          ? isArabic
            ? 'جارٍ تحديد موقعك...'
            : 'Detecting your location...'
          : isArabic
            ? 'استخدم موقعي'
            : 'Use my location'}
      </button>

      {locationError && (
        <p role="alert" className="text-sm text-red-400">
          {locationError}
        </p>
      )}

      {errors.country?.message && <p className="text-sm text-red-400">{errors.country.message}</p>}
    </div>
  );
}
