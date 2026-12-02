export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ address: string; city: string; postalCode: string; country: string; displayName: string } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
      { headers: { Accept: 'application/json' } },
    );
    if (!response.ok) return null;

    const data = await response.json();
    const address = data?.address ?? {};
    const addressLine =
      [address.house_number, address.road].filter(Boolean).join(' ') ||
      address.pedestrian ||
      address.neighbourhood ||
      '';
    const city =
      address.city ||
      address.town ||
      address.village ||
      address.hamlet ||
      address.suburb ||
      address.city_district ||
      '';
    const postalCode = address.postcode || '';
    const country = address.country || '';

    return {
      address: addressLine,
      city,
      postalCode,
      country,
      displayName: data?.display_name || '',
    };
  } catch {
    return null;
  }
}
