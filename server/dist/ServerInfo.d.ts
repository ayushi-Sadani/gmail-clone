export interface IServerInfo {
    smtp: {
        host: string;
        port: number;
        auth: {
            user: string;
            pass: string;
        };
    };
    imap: {
        host: string;
        port: number;
        auth: {
            user: string;
            pass: string;
        };
    };
}
export declare let serverInfo: IServerInfo;
//# sourceMappingURL=ServerInfo.d.ts.map