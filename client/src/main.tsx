import React from "react";
import "normalize.css";
import "./css/main.css";
import BaseLayout from "./code/components/BaseLayout";
import * as IMAP from "./code/IMAP";
import * as Contacts from "./code/Contacts";

declare const require: (name: string) => any;
const ReactDOM: { render: (node: React.ReactElement, container: Element) => BaseLayout | null } =
  require("react-dom");

const rootElement: HTMLElement | null = document.getElementById("root");

if (!rootElement) {
  throw new Error("Unable to find application root element");
}

const baseComponent = ReactDOM.render(<BaseLayout />, rootElement);

if (!baseComponent) {
  throw new Error("Unable to render application root");
}

const loadInitialData = async (): Promise<void> => {
  baseComponent.state.showHidePleaseWait(true);

  try {
    const imapWorker: IMAP.Worker = new IMAP.Worker();
    const contactsWorker: Contacts.Worker = new Contacts.Worker();

    const [mailboxes, contacts] = await Promise.all([
      imapWorker.listMailboxes(),
      contactsWorker.listContacts()
    ]);

    const safeMailboxes = Array.isArray(mailboxes) ? mailboxes : [];
    const safeContacts = Array.isArray(contacts) ? contacts : [];

    baseComponent.setState({
      mailboxes: safeMailboxes.slice(0),
      contacts: safeContacts.map((inContact) => ({
        _id: inContact._id,
        name: inContact.name,
        email: inContact.email
      }))
    }, () => {
      if (safeMailboxes.length > 0) {
        baseComponent.state.openInbox();
      }
    });
  } catch (inError) {
    // eslint-disable-next-line no-console
    console.error("Failed to load initial data", inError);
    baseComponent.setState({
      mailboxes: [],
      contacts: []
    });
  } finally {
    baseComponent.state.showHidePleaseWait(false);
  }
};

void loadInitialData();
