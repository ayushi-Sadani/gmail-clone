import Mail from "nodemailer/lib/mailer";
import * as nodemailer from "nodemailer";
import type { SendMailOptions, SentMessageInfo } from "nodemailer";
import type { IServerInfo } from "./ServerInfo";

export class Worker {
  private static serverInfo: IServerInfo;

  public constructor(inServerInfo: IServerInfo) {
    Worker.serverInfo = inServerInfo;
  }

  public sendMessage(inOptions: SendMailOptions & { message?: string }): Promise<string> {
    return new Promise((inResolve, inReject) => {
      const transport: Mail = nodemailer.createTransport(Worker.serverInfo.smtp);
  
      // If caller mistakenly used "message", map it to "text"
      const fixedOptions: SendMailOptions = {
        ...inOptions,
        text: inOptions.text ?? (inOptions as any).message
      };
  
      transport.sendMail(fixedOptions, (inError, inInfo) => {
        if (inError) inReject(inError);
        else inResolve(inInfo.response ?? "ok");
      });
    });
  }
}
