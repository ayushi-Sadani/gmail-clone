import React from "react";
import Button from "@material-ui/core/Button";
import CreateIcon from "@material-ui/icons/Create";
import PersonAddIcon from "@material-ui/icons/PersonAdd";
import { IAppState } from "../state";

interface IProps {
  state: IAppState;
}

const Toolbar = ({ state }: IProps) => (
  <div className="toolbarContent">
    <Button
      variant="contained"
      color="primary"
      size="small"
      style={{ marginRight: 10 }}
      onClick={ () => state.showComposeMessage("new") }
    >
      <CreateIcon style={{ marginRight: 8 }} />
      New Message
    </Button>
    <Button
      variant="contained"
      color="primary"
      size="small"
      onClick={ state.showAddContact }
    >
      <PersonAddIcon style={{ marginRight: 8 }} />
      New Contact
    </Button>
  </div>
);

export default Toolbar;
