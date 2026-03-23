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
export declare class Worker {
    private static serverInfo;
    constructor(inServerInfo: IServerInfo);
    private connectToServer;
    private disconnect;
    listMailboxes(): Promise<IMailbox[]>;
    listMessages(inCallOptions: ICallOptions): Promise<IMessage[]>;
    getMessageBody(inCallOptions: ICallOptions): Promise<string>;
    deleteMessage(inCallOptions: ICallOptions): Promise<any>;
    searchMessages(inCallOptions: ICallOptions): Promise<IMessage[]>;
}
//# sourceMappingURL=IMAP.d.ts.map