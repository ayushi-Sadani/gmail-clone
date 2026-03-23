import axios, { AxiosResponse } from "axios";
import { config } from "./config";

export interface IMailbox {
  name: string;
  path: string;
}

export interface IMessage {
  id: string;
  date: string;
  from: string;
  subject: string;
  body?: string;
}

const normalizeMailboxResponse = (inData: any): IMailbox[] => {
  const finalMailboxes: IMailbox[] = [];
  const seenPaths = new Set<string>();

  const pushMailbox = (inName: unknown, inPath: unknown): void => {
    const path: string = String(inPath ?? "").trim();
    const name: string = String(inName ?? path).trim();
    if (!path || seenPaths.has(path)) {
      return;
    }
    finalMailboxes.push({ name, path });
    seenPaths.add(path);
  };

  const iterate = (inValue: any): void => {
    if (!inValue) {
      return;
    }
    if (Array.isArray(inValue)) {
      inValue.forEach(iterate);
      return;
    }
    if (typeof inValue === "string") {
      pushMailbox(inValue, inValue);
      return;
    }
    if (typeof inValue !== "object") {
      return;
    }

    if ("name" in inValue || "path" in inValue) {
      pushMailbox(inValue.name, inValue.path);
    }

    if (Array.isArray(inValue.children)) {
      iterate(inValue.children);
      return;
    }

    Object.values(inValue).forEach((inChild: any) => {
      if (typeof inChild === "object") {
        iterate(inChild);
      }
    });
  };

  iterate(inData);
  return finalMailboxes;
};

export class Worker {
  public async listMailboxes(): Promise<IMailbox[]> {
    const response: AxiosResponse = await axios.get(`${config.serverAddress}/mailboxes`);
    return normalizeMailboxResponse(response.data);
  }

  public async listMessages(inMailbox: string): Promise<IMessage[]> {
    const mailboxPath: string = encodeURIComponent(inMailbox);
    const response: AxiosResponse = await axios.get(
      `${config.serverAddress}/mailboxes/${mailboxPath}`
    );
    return response.data;
  }

  public async getMessageBody(inID: string, inMailbox: string): Promise<string> {
    const mailboxPath: string = encodeURIComponent(inMailbox);
    const response: AxiosResponse = await axios.get(
      `${config.serverAddress}/messages/${mailboxPath}/${inID}`
    );
    return response.data;
  }

  public async deleteMessage(inID: string, inMailbox: string): Promise<void> {
    const mailboxPath: string = encodeURIComponent(inMailbox);
    await axios.delete(`${config.serverAddress}/messages/${mailboxPath}/${inID}`);
  }

  public async searchMessages(inMailbox: string, inQuery: string): Promise<IMessage[]> {
    const mailboxPath: string = encodeURIComponent(inMailbox);
    const response: AxiosResponse = await axios.get(
      `${config.serverAddress}/messages/search/${mailboxPath}`,
      { params: { query: inQuery } }
    );
    return response.data;
  }
}
