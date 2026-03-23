import React, { Component } from "react";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import { createState, IAppState } from "../state";
import Toolbar from "./Toolbar";
import Sidebar from "./Sidebar";
import MailboxList from "./MailboxList";
import MessageList from "./MessageList";
import WelcomeView from "./WelcomeView";
import MessageView from "./MessageView";
import ContactView from "./ContactView";
import ContactList from "./ContactList";

class BaseLayout extends Component<{}, IAppState> {
  state = createState(this);

  render() {
    return (
      <div className="appContainer">
        <Dialog
          open={ this.state.pleaseWaitVisible }
          disableEscapeKeyDown={ true }
          transitionDuration={ 0 }
        >
          <DialogTitle style={{ textAlign: "center" }}>
            Please Wait
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              ...Contacting server...
            </DialogContentText>
          </DialogContent>
        </Dialog>
        <div className="toolbar">
          <Toolbar state={ this.state } />
        </div>
        <div className="leftRail">
          <Sidebar state={ this.state } />
          <div className="mailboxList">
            <MailboxList state={ this.state } />
          </div>
        </div>
        <div className="centerArea">
          <div className="messageList">
            <MessageList state={ this.state } />
          </div>
          <div className="centerViews">
            { this.state.currentView === "welcome" &&
              <WelcomeView
                title="Welcome to MailBag!"
                subtitle=""
              />
            }
            { this.state.currentView === "contacts" &&
              <WelcomeView
                title="All Contacts"
                subtitle="Select a contact from the right to view details."
              />
            }
            { (this.state.currentView === "message" ||
              this.state.currentView === "compose") &&
              <MessageView state={ this.state } />
            }
            { (this.state.currentView === "contact" ||
              this.state.currentView === "contactAdd" ||
              this.state.currentView === "contactEdit" ||
              this.state.currentView === "contactDelete") &&
              <ContactView state={ this.state } />
            }
          </div>
        </div>
        <div className="contactList">
          <ContactList state={ this.state } />
        </div>
      </div>
    );
  }
}

export default BaseLayout;
