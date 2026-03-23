export interface IContact {
    _id?: string;
    name: string;
    email: string;
}
export declare class Worker {
    private db;
    constructor();
    listContacts(): Promise<IContact[]>;
    addContact(inContact: IContact): Promise<IContact>;
    deleteContact(inID: string): Promise<string>;
    updateContact(inContact: IContact): Promise<IContact>;
}
//# sourceMappingURL=contacts.d.ts.map