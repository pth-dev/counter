import webpush from "web-push";

type VapidKeys = {
  publicKey: string;
  privateKey: string;
};

let cachedVapidKeys: VapidKeys | null = null;

function getVapidSubject() {
  return process.env.WEB_PUSH_SUBJECT ?? "mailto:admin@example.com";
}

export function getVapidKeys(): VapidKeys {
  if (cachedVapidKeys) {
    return cachedVapidKeys;
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (publicKey && privateKey) {
    cachedVapidKeys = { publicKey, privateKey };
    return cachedVapidKeys;
  }

  // Dev fallback: generate ephemeral keys so implementation works out-of-the-box.
  cachedVapidKeys = webpush.generateVAPIDKeys();
  return cachedVapidKeys;
}

export function configureWebPush() {
  const keys = getVapidKeys();
  webpush.setVapidDetails(getVapidSubject(), keys.publicKey, keys.privateKey);
}

export { webpush };