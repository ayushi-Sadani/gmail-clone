import { config } from "./config";
import * as IMAP from "./IMAP";
import * as Contacts from "./Contacts";
import * as SMTP from "./SMTP";

export interface IAppState {
  pleaseWaitVisible: boolean;
  currentView: "welcome" | "message" | "compose" | "contact" | "contactAdd" | "contacts" | "contactEdit" | "contactDelete";
  currentMailbox: string;
  mailboxes: any[];
  contacts: Contacts.IContact[];
  messages: IMAP.IMessage[];
  searchQuery: string;
  contactLookup: string;
  messageTo: string;
  messageSubject: string;
  messageBody: string;
  messageFrom: string;
  messageID: string;
  messageDate: string;
  contactID: string | null;
  contactName: string;
  contactEmail: string;
  showComposeMessage: (mode: "new" | "reply" | "contact") => void;
  showAddContact: () => void;
  showWelcome: () => void;
  showAllContacts: () => void;
  showContact: (id: string | undefined, name: string, email: string) => void;
  showEditContact: () => void;
  showDeleteContact: () => void;
  cancelEditContact: () => void;
  fieldChangeHandler: (event: any) => void;
  setContactLookup: (lookup: string) => void;
  setSearchQuery: (query: string) => void;
  saveContact: () => Promise<void>;
  updateContact: () => Promise<void>;
  deleteContact: () => Promise<void>;
  showHidePleaseWait: (visible: boolean) => void;
  getMessages: (path: string) => Promise<void>;
  searchMessages: () => Promise<void>;
  clearMessages: () => void;
  addMessageToList: (message: IMAP.IMessage) => void;
  showMessage: (message: IMAP.IMessage) => Promise<void>;
  sendMessage: () => Promise<void>;
  deleteMessage: () => Promise<void>;
  setCurrentMailbox: (path: string) => void;
  openInbox: () => void;
}

export function createState(inParentComponent: unknown): IAppState {
  const owner = inParentComponent as { state: any; setState: (value: object) => void };
  const findContactByLookup = (inLookup: string): Contacts.IContact | null => {
    const lookup: string = String(inLookup).trim();
    if (!lookup) {
      return null;
    }
    const loweredLookup: string = lookup.toLowerCase();
    const byId = owner.state.contacts.find((inContact: Contacts.IContact) => inContact._id === lookup);
    if (byId) {
      return byId;
    }
    return owner.state.contacts.find((inContact: Contacts.IContact) => (
      String(inContact.email).toLowerCase() === loweredLookup ||
      String(inContact.name).toLowerCase() === loweredLookup
    )) ?? null;
  };

  return {
    pleaseWaitVisible: false,
    currentView: "welcome",
    currentMailbox: "",
    mailboxes: [],
    contacts: [],
    messages: [],
    searchQuery: "",
    contactLookup: "",
    messageTo: "",
    messageSubject: "",
    messageBody: "",
    messageFrom: config.userEmail,
    messageID: "",
    messageDate: "",
    contactID: null,
    contactName: "",
    contactEmail: "",
    showComposeMessage: (inType: "new" | "reply" | "contact") => {
      switch (inType) {
        case "new":
          owner.setState({
            currentView: "compose",
            messageTo: "",
            messageSubject: "",
            messageBody: "",
            messageFrom: config.userEmail
          });
          break;
        case "reply":
          owner.setState({
            currentView: "compose",
            messageTo: owner.state.messageFrom,
            messageSubject: `Re: ${owner.state.messageSubject}`,
            messageBody: `\n\n---- Original Message ----\n\n${owner.state.messageBody}`,
            messageFrom: config.userEmail
          });
          break;
        case "contact":
          owner.setState({
            currentView: "compose",
            messageTo: owner.state.contactEmail,
            messageSubject: "",
            messageBody: "",
            messageFrom: config.userEmail
          });
          break;
      }
    },
    showAddContact: () => {
      owner.setState({
        currentView: "contactAdd",
        contactID: null,
        contactName: "",
        contactEmail: ""
      });
    },
    showWelcome: () => {
      owner.setState({ currentView: "welcome" });
    },
    showAllContacts: () => {
      owner.setState({
        currentView: "contacts",
        messageID: "",
        messageSubject: "",
        messageBody: ""
      });
    },
    showContact: (inID: string | undefined, inName: string, inEmail: string) => {
      owner.setState({
        currentView: "contact",
        contactID: inID ?? null,
        contactLookup: inID ?? inEmail,
        contactName: inName,
        contactEmail: inEmail
      });
    },
    showEditContact: () => {
      owner.setState({
        currentView: "contactEdit",
        contactLookup: owner.state.contactID ?? owner.state.contactEmail ?? ""
      });
    },
    showDeleteContact: () => {
      owner.setState({
        currentView: "contactDelete",
        contactLookup: owner.state.contactID ?? owner.state.contactEmail ?? ""
      });
    },
    cancelEditContact: () => {
      if (owner.state.contactID == null) {
        owner.setState({ currentView: "contacts" });
        return;
      }
      const selectedContact = owner.state.contacts.find(
        (inElement: Contacts.IContact) => inElement._id === owner.state.contactID
      );
      owner.setState({
        currentView: "contact",
        contactLookup: selectedContact?._id ?? owner.state.contactLookup,
        contactName: selectedContact?.name ?? owner.state.contactName,
        contactEmail: selectedContact?.email ?? owner.state.contactEmail
      });
    },
    fieldChangeHandler: (inEvent: any) => {
      if (inEvent.target.id === "contactName" && inEvent.target.value.length > 16) {
        return;
      }
      owner.setState({ [inEvent.target.id]: inEvent.target.value });
    },
    setContactLookup: (inLookup: string) => {
      const matchedContact: Contacts.IContact | null = findContactByLookup(inLookup);
      owner.setState({
        contactLookup: inLookup,
        contactID: matchedContact?._id ?? owner.state.contactID,
        contactName: matchedContact?.name ?? owner.state.contactName,
        contactEmail: matchedContact?.email ?? owner.state.contactEmail
      });
    },
    setSearchQuery: (inQuery: string) => {
      owner.setState({ searchQuery: inQuery });
    },
    saveContact: async () => {
      owner.state.showHidePleaseWait(true);
      const contactsWorker: Contacts.Worker = new Contacts.Worker();
      await contactsWorker.addContact({
        name: owner.state.contactName,
        email: owner.state.contactEmail
      });
      const cl: Contacts.IContact[] = await contactsWorker.listContacts();
      owner.state.showHidePleaseWait(false);
      owner.setState({
        contacts: cl,
        currentView: "contacts",
        contactID: null,
        contactLookup: "",
        contactName: "",
        contactEmail: ""
      });
    },
    updateContact: async () => {
      const matchedContact: Contacts.IContact | null = findContactByLookup(owner.state.contactLookup);
      const targetID: string = matchedContact?._id ??
        owner.state.contactID ??
        String(owner.state.contactLookup ?? "").trim();
      if (!targetID) {
        return;
      }
      owner.state.showHidePleaseWait(true);
      const contactsWorker: Contacts.Worker = new Contacts.Worker();
      const updatedContact: Contacts.IContact = await contactsWorker.updateContact({
        _id: targetID,
        name: owner.state.contactName,
        email: owner.state.contactEmail
      });
      const cl: Contacts.IContact[] = await contactsWorker.listContacts();
      owner.state.showHidePleaseWait(false);
      owner.setState({
        contacts: cl,
        currentView: "contact",
        contactID: updatedContact._id ?? owner.state.contactID,
        contactLookup: updatedContact._id ?? targetID,
        contactName: updatedContact.name,
        contactEmail: updatedContact.email
      });
    },
    deleteContact: async () => {
      const matchedContact: Contacts.IContact | null = findContactByLookup(owner.state.contactLookup);
      const targetID: string = matchedContact?._id ??
        owner.state.contactID ??
        String(owner.state.contactLookup ?? "").trim();
      if (!targetID) {
        return;
      }
      owner.state.showHidePleaseWait(true);
      const contactsWorker: Contacts.Worker = new Contacts.Worker();
      await contactsWorker.deleteContact(targetID);
      const cl: Contacts.IContact[] = await contactsWorker.listContacts();
      owner.state.showHidePleaseWait(false);
      owner.setState({
        contacts: cl,
        currentView: "contacts",
        contactID: null,
        contactLookup: "",
        contactName: "",
        contactEmail: ""
      });
    },
    showHidePleaseWait: (inVisible: boolean) => {
      owner.setState({ pleaseWaitVisible: inVisible });
    },
    getMessages: async (inPath: string) => {
      owner.state.showHidePleaseWait(true);
      const imapWorker: IMAP.Worker = new IMAP.Worker();
      const messages: IMAP.IMessage[] = await imapWorker.listMessages(inPath);
      owner.state.showHidePleaseWait(false);
      owner.state.clearMessages();
      messages.forEach((inMessage: IMAP.IMessage) => {
        owner.state.addMessageToList(inMessage);
      });
    },
    searchMessages: async () => {
      const searchMailbox: string = owner.state.currentMailbox ||
        owner.state.mailboxes.find((inMailbox: any) => (
          String(inMailbox.name).toLowerCase() === "inbox" ||
          String(inMailbox.path).toLowerCase() === "inbox"
        ))?.path ||
        owner.state.mailboxes[0]?.path ||
        "";

      if (!searchMailbox) {
        return;
      }

      owner.state.showHidePleaseWait(true);
      const imapWorker: IMAP.Worker = new IMAP.Worker();
      const messages: IMAP.IMessage[] = await imapWorker.searchMessages(
        searchMailbox,
        owner.state.searchQuery
      );
      owner.state.showHidePleaseWait(false);

      owner.state.clearMessages();
      messages.forEach((inMessage: IMAP.IMessage) => {
        owner.state.addMessageToList(inMessage);
      });
      owner.setState({
        currentMailbox: searchMailbox,
        currentView: "welcome"
      });
    },
    clearMessages: () => {
      owner.setState({ messages: [] });
    },
    addMessageToList: (inMessage: IMAP.IMessage) => {
      const cl = owner.state.messages.slice(0);
      cl.push({
        id: inMessage.id,
        date: inMessage.date,
        from: inMessage.from,
        subject: inMessage.subject
      });
      owner.setState({ messages: cl });
    },
    showMessage: async (inMessage: IMAP.IMessage) => {
      owner.state.showHidePleaseWait(true);
      const imapWorker: IMAP.Worker = new IMAP.Worker();
      const mb: string = await imapWorker.getMessageBody(
        inMessage.id,
        owner.state.currentMailbox
      );
      owner.state.showHidePleaseWait(false);
      owner.setState({
        currentView: "message",
        messageID: inMessage.id,
        messageDate: inMessage.date,
        messageFrom: inMessage.from,
        messageTo: "",
        messageSubject: inMessage.subject,
        messageBody: mb
      });
    },
    sendMessage: async () => {
      owner.state.showHidePleaseWait(true);
      const smtpWorker: SMTP.Worker = new SMTP.Worker();
      await smtpWorker.sendMessage(
        owner.state.messageTo,
        owner.state.messageFrom,
        owner.state.messageSubject,
        owner.state.messageBody
      );
      owner.state.showHidePleaseWait(false);
      owner.setState({ currentView: "welcome" });
    },
    deleteMessage: async () => {
      owner.state.showHidePleaseWait(true);
      const imapWorker: IMAP.Worker = new IMAP.Worker();
      await imapWorker.deleteMessage(owner.state.messageID, owner.state.currentMailbox);
      owner.state.showHidePleaseWait(false);
      const cl = owner.state.messages.filter(
        (inElement: IMAP.IMessage) => inElement.id !== owner.state.messageID
      );
      owner.setState({ messages: cl, currentView: "welcome" });
    },
    setCurrentMailbox: (inPath: string) => {
      owner.setState({
        currentView: "welcome",
        currentMailbox: inPath
      });
      owner.state.getMessages(inPath);
    },
    openInbox: () => {
      const inboxPath: string = owner.state.mailboxes.find((inMailbox: any) => (
        String(inMailbox.name).toLowerCase() === "inbox" ||
        String(inMailbox.path).toLowerCase() === "inbox"
      ))?.path || owner.state.mailboxes[0]?.path || "";

      if (!inboxPath) {
        return;
      }
      owner.state.setCurrentMailbox(inboxPath);
    }
  };
}
