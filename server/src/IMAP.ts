const ImapClient = require("emailjs-imap-client");
import type { ParsedMail } from "mailparser";
import { simpleParser } from "mailparser";
import type { IServerInfo } from "./ServerInfo";

export interface ICallOptions {
  mailbox: string;
  id?: number;
  query?: string;
}

export interface IMessage {
  id: string;
  date: string;
  from: string;
  subject: string;
  body?: string;
}

export interface IMailbox {
  name: string;
  path: string;
}

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

export class Worker {
  private static serverInfo: IServerInfo;

  public constructor(inServerInfo: IServerInfo) {
    Worker.serverInfo = inServerInfo;
  }

  private async connectToServer(): Promise<any> {
    const client: any = new ImapClient.default(
      Worker.serverInfo.imap.host,
      Worker.serverInfo.imap.port,
      { auth: Worker.serverInfo.imap.auth }
    );
    client.logLevel = client.LOG_LEVEL_NONE;
    client.onerror = (inError: Error) => {
      // eslint-disable-next-line no-console
      console.log("IMAP.Worker.connectToServer(): Connection error", inError);
    };
    await client.connect();
    return client;
  }

  private async disconnect(client: any): Promise<void> {
    if (!client) {
      return;
    }
    if (typeof client.logout === "function") {
      await client.logout();
      return;
    }
    if (typeof client.close === "function") {
      await client.close();
    }
  }

  public async listMailboxes(): Promise<IMailbox[]> {
    const client: any = await this.connectToServer();
    const mailboxes: any = await client.listMailboxes();
    await this.disconnect(client);

    const finalMailboxes: IMailbox[] = [];
    const iterateChildren = (inArray: any[]): void => {
      if (!Array.isArray(inArray)) {
        return;
      }
      inArray.forEach((inValue: any) => {
        finalMailboxes.push({
          name: String(inValue.name ?? ""),
          path: String(inValue.path ?? ""),
        });
        iterateChildren(inValue.children);
      });
    };

    iterateChildren(mailboxes?.children);
    return finalMailboxes;
  }

  public async listMessages(inCallOptions: ICallOptions): Promise<IMessage[]> {
    const client: any = await this.connectToServer();
    const mailbox: any = await client.selectMailbox(inCallOptions.mailbox);
    if (mailbox.exists === 0) {
      await this.disconnect(client);
      return [];
    }

    const messages: any[] = await client.listMessages(
      inCallOptions.mailbox,
      "1:*",
      ["uid", "envelope"]
    );
    await this.disconnect(client);

    const finalMessages: IMessage[] = [];
    messages.forEach((inValue: any) => {
      finalMessages.push({
        id: String(inValue.uid),
        date: String(inValue.envelope.date),
        from: String(inValue.envelope.from[0].address),
        subject: String(inValue.envelope.subject),
      });
    });
    return finalMessages;
  }

  public async getMessageBody(inCallOptions: ICallOptions): Promise<string> {
    if (typeof inCallOptions.id !== "number") {
      throw new Error("Message id is required");
    }
    const client = await this.connectToServer();
    const messages: any[] = await client.listMessages(
      inCallOptions.mailbox,
      inCallOptions.id,
      ["body[]"],
      { byUid: true }
    );
    const parsed: ParsedMail = await simpleParser(messages[0]["body[]"]);
    await this.disconnect(client);
    return parsed.text ?? "";
  }

  public async deleteMessage(inCallOptions: ICallOptions): Promise<any> {
    if (typeof inCallOptions.id !== "number") {
      throw new Error("Message id is required");
    }
    const client = await this.connectToServer();
    await client.deleteMessages(
      inCallOptions.mailbox,
      inCallOptions.id,
      { byUid: true }
    );
    await this.disconnect(client);
  }

  public async searchMessages(inCallOptions: ICallOptions): Promise<IMessage[]> {
    const query: string = String(inCallOptions.query ?? "").trim().toLowerCase();
    const messages: IMessage[] = await this.listMessages({
      mailbox: inCallOptions.mailbox
    });

    if (!query) {
      return messages;
    }

    return messages.filter((inMessage: IMessage) => {
      const from: string = String(inMessage.from ?? "").toLowerCase();
      const subject: string = String(inMessage.subject ?? "").toLowerCase();
      return from.includes(query) || subject.includes(query);
    });
  }
}
