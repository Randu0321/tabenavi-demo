# TABENAVI photo and sample-data notes

- Restaurant and menu cards now use real food/restaurant photography hosted by Unsplash (`images.unsplash.com`). Photos are illustrative food photography; they do **not** claim to depict the named sample restaurant or its exact dishes.
- Restaurant names and menu names in `shared/catalog.ts` are sample/demo content. Prices are illustrative JPY values, not verified restaurant prices. Do not present this seed content as verified live business information.
- The current seed script marks records as demo data (`isDemo: true`). MySQL stores these records when the existing seed command is run with a valid database configuration.
- Unsplash permits many personal and commercial uses under its license; review the current license and any restrictions before production deployment: https://unsplash.com/license
