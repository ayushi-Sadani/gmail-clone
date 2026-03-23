const browserHost =
  typeof window !== "undefined" && window.location?.hostname
    ? window.location.hostname
    : "localhost";

export const config: {
  serverAddress: string;
  userEmail: string;
} = {
  serverAddress: `http://${browserHost}:3000`,
  userEmail: "user@human.com"
};
