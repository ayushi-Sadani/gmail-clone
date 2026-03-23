"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Worker = void 0;
const ImapClient = require("emailjs-imap-client");
const mailparser_1 = require("mailparser");
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
class Worker {
    static serverInfo;
    constructor(inServerInfo) {
        Worker.serverInfo = inServerInfo;
    }
    async connectToServer() {
        const client = new ImapClient.default(Worker.serverInfo.imap.host, Worker.serverInfo.imap.port, { auth: Worker.serverInfo.imap.auth });
        client.logLevel = client.LOG_LEVEL_NONE;
        client.onerror = (inError) => {
            // eslint-disable-next-line no-console
            console.log("IMAP.Worker.connectToServer(): Connection error", inError);
        };
        await client.connect();
        return client;
    }
    async disconnect(client) {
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
    async listMailboxes() {
        const client = await this.connectToServer();
        const mailboxes = await client.listMailboxes();
        await this.disconnect(client);
        const finalMailboxes = [];
        const iterateChildren = (inArray) => {
            if (!Array.isArray(inArray)) {
                return;
            }
            inArray.forEach((inValue) => {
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
    async listMessages(inCallOptions) {
        const client = await this.connectToServer();
        const mailbox = await client.selectMailbox(inCallOptions.mailbox);
        if (mailbox.exists === 0) {
            await this.disconnect(client);
            return [];
        }
        const messages = await client.listMessages(inCallOptions.mailbox, "1:*", ["uid", "envelope"]);
        await this.disconnect(client);
        const finalMessages = [];
        messages.forEach((inValue) => {
            finalMessages.push({
                id: String(inValue.uid),
                date: String(inValue.envelope.date),
                from: String(inValue.envelope.from[0].address),
                subject: String(inValue.envelope.subject),
            });
        });
        return finalMessages;
    }
    async getMessageBody(inCallOptions) {
        if (typeof inCallOptions.id !== "number") {
            throw new Error("Message id is required");
        }
        const client = await this.connectToServer();
        const messages = await client.listMessages(inCallOptions.mailbox, inCallOptions.id, ["body[]"], { byUid: true });
        const parsed = await (0, mailparser_1.simpleParser)(messages[0]["body[]"]);
        await this.disconnect(client);
        return parsed.text ?? "";
    }
    async deleteMessage(inCallOptions) {
        if (typeof inCallOptions.id !== "number") {
            throw new Error("Message id is required");
        }
        const client = await this.connectToServer();
        await client.deleteMessages(inCallOptions.mailbox, inCallOptions.id, { byUid: true });
        await this.disconnect(client);
    }
    async searchMessages(inCallOptions) {
        const query = String(inCallOptions.query ?? "").trim().toLowerCase();
        const messages = await this.listMessages({
            mailbox: inCallOptions.mailbox
        });
        if (!query) {
            return messages;
        }
        return messages.filter((inMessage) => {
            const from = String(inMessage.from ?? "").toLowerCase();
            const subject = String(inMessage.subject ?? "").toLowerCase();
            return from.includes(query) || subject.includes(query);
        });
    }
}
exports.Worker = Worker;
//# sourceMappingURL=IMAP.js.map