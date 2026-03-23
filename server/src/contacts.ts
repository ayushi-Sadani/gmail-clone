import * as path from "path";
import type Nedb from "nedb";

// NeDB relies on legacy util helpers removed in newer Node versions.
const utilCompat = require("util") as {
  isDate?: (value: unknown) => value is Date;
  isRegExp?: (value: unknown) => value is RegExp;
};
if (typeof utilCompat.isDate !== "function") {
  utilCompat.isDate = (value: unknown): value is Date => value instanceof Date;
}
if (typeof utilCompat.isRegExp !== "function") {
  utilCompat.isRegExp = (value: unknown): value is RegExp => value instanceof RegExp;
}
const Datastore = require("nedb");

export interface IContact {
  _id?: string;
  name: string;
  email: string;
}

export class Worker {
  private db: Nedb;

  public constructor() {
    this.db = new Datastore({
      filename: path.join(__dirname, "contacts.db"),
      autoload: true,
    });
  }

  public listContacts(): Promise<IContact[]> {
    return new Promise((inResolve, inReject) => {
      this.db.find({}, (inError: Error | null, inDocs: IContact[]) => {
        if (inError) {
          inReject(inError);
        } else {
          inResolve(inDocs);
        }
      });
    });
  }

  public addContact(inContact: IContact): Promise<IContact> {
    return new Promise((inResolve, inReject) => {
      this.db.insert(inContact, (inError: Error | null, inNewDoc: IContact) => {
        if (inError) {
          inReject(inError);
        } else {
          inResolve(inNewDoc);
        }
      });
    });
  }

  public deleteContact(inID: string): Promise<string> {
    return new Promise((inResolve, inReject) => {
      this.db.remove(
        { _id: inID },
        {},
        (inError: Error | null, inNumRemoved: number) => {
          if (inError) {
            inReject(inError);
          } else {
            inResolve(String(inNumRemoved));
          }
        }
      );
    });
  }

  public updateContact(inContact: IContact): Promise<IContact> {
    return new Promise((inResolve, inReject) => {
      if (!inContact._id) {
        inReject(new Error("Contact _id is required"));
        return;
      }

      this.db.update(
        { _id: inContact._id },
        { $set: { name: inContact.name, email: inContact.email } },
        {},
        (inError: Error | null, inNumUpdated: number) => {
          if (inError) {
            inReject(inError);
            return;
          }
          if (inNumUpdated === 0) {
            inReject(new Error("Contact not found"));
            return;
          }

          this.db.findOne(
            { _id: inContact._id },
            (inFindError: Error | null, inUpdatedDoc: IContact) => {
              if (inFindError) {
                inReject(inFindError);
              } else {
                inResolve(inUpdatedDoc);
              }
            }
          );
        }
      );
    });
  }
}