/** The largest image the API stores. The browser shrinks photos before it sends them, so only a large GIF gets near it. */
export const MAX_ASSET_SIZE = 10 * 1024 * 1024;
export const MAX_ASSET_LABEL = "10 MB";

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
