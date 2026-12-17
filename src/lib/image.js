/**
 * Images uploaded through the admin are served straight from the API, without
 * Next's image optimizer: the optimizer gives up after 7 seconds, and large
 * uploads from the API can take longer than that to download.
 */
export const isRemoteImage = (src) => typeof src === "string" && /^https?:\/\//.test(src);
