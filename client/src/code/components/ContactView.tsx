import React from "react";
import TextField from "@material-ui/core/TextField";
import Button from "@material-ui/core/Button";
import { IAppState } from "../state";

interface IProps {
  state: IAppState;
}

const ContactView = ({ state }: IProps) => (
  <form onSubmit={ (inEvent) => inEvent.preventDefault() }>
    { (state.currentView === "contactEdit" || state.currentView === "contactDelete") &&
      <>
        <TextField
          margin="dense"
          id="contactLookup"
          label="Contact ID, Name, or Email"
          value={ state.contactLookup }
          variant="outlined"
          InputProps={{ style: { color: "#000000" } }}
          style={{ width: 520 }}
          onChange={ (inEvent) => state.setContactLookup(inEvent.target.value) }
        />
        <br />
      </>
    }
    <TextField
      margin="dense"
      id="contactName"
      label="Name"
      value={ state.contactName }
      variant="outlined"
      InputProps={{ style: { color: "#000000" } }}
      disabled={ state.currentView === "contact" || state.currentView === "contactDelete" }
      style={{ width: 260 }}
      onChange={ state.fieldChangeHandler }
    />
    <br />
    <TextField
      margin="dense"
      id="contactEmail"
      label="Email"
      value={ state.contactEmail }
      variant="outlined"
      InputProps={{ style: { color: "#000000" } }}
      disabled={ state.currentView === "contact" || state.currentView === "contactDelete" }
      style={{ width: 520 }}
      onChange={ state.fieldChangeHandler }
    />
    <br />
    { state.currentView === "contactAdd" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10 }}
        onClick={ state.saveContact }
      >
        Save
      </Button>
    }
    { state.currentView === "contact" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10, marginRight: 10 }}
        onClick={ state.showEditContact }
      >
        Edit
      </Button>
    }
    { state.currentView === "contact" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10, marginRight: 10 }}
        onClick={ state.deleteContact }
      >
        Delete
      </Button>
    }
    { state.currentView === "contact" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10 }}
        onClick={ () => state.showComposeMessage("contact") }
      >
        Send Email
      </Button>
    }
    { state.currentView === "contactEdit" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10, marginRight: 10 }}
        onClick={ state.updateContact }
      >
        Update
      </Button>
    }
    { state.currentView === "contactDelete" &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10, marginRight: 10 }}
        onClick={ state.deleteContact }
      >
        Delete
      </Button>
    }
    { (state.currentView === "contactEdit" || state.currentView === "contactDelete") &&
      <Button
        type="button"
        className="contactActionButton"
        variant="contained"
        color="primary"
        size="small"
        style={{ marginTop: 10 }}
        onClick={ state.cancelEditContact }
      >
        Cancel
      </Button>
    }
  </form>
);

export default ContactView;
