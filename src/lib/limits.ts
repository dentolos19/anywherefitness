export const MAX_ASSET_SIZE = 50 * 1024 * 1024;

/** The most characters each text field accepts, shared by the forms and the API. */
export const TEXT_LIMITS = {
  description: 5000,
  email: 254,
  message: 5000,
  name: 100,
  password: 1000,
  title: 200,
  username: 50,
};

export const isWithinLimits = (values: Partial<Record<keyof typeof TEXT_LIMITS, string>>) =>
  Object.entries(values).every(([field, value]) => value.length <= TEXT_LIMITS[field as keyof typeof TEXT_LIMITS]);
