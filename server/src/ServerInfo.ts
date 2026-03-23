const path = require("path");
const fs = require("fs");

export interface IServerInfo {
  smtp: {
    host: string;
    port: number;
    auth: { user: string; pass: string };
  };
  imap: {
    host: string;
    port: number;
    auth: { user: string; pass: string };
  };
}

export let serverInfo: IServerInfo;

const rawInfo: string = fs.readFileSync(
  path.join(__dirname, "../serverInfo.json"),
  "utf8"
);

serverInfo = JSON.parse(rawInfo);
