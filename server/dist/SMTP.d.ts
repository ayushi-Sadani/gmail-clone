import type { SendMailOptions } from "nodemailer";
import type { IServerInfo } from "./ServerInfo";
export declare class Worker {
    private static serverInfo;
    constructor(inServerInfo: IServerInfo);
    sendMessage(inOptions: SendMailOptions & {
        message?: string;
    }): Promise<string>;
}
//# sourceMappingURL=SMTP.d.ts.map