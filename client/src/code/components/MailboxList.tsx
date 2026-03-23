import React from "react";
import List from "@material-ui/core/List";
import Chip from "@material-ui/core/Chip";
import { IAppState } from "../state";

interface IProps {
  state: IAppState;
}

const MailboxList = ({ state }: IProps) => (
  <List className="mailboxListInner">
    {(Array.isArray(state.mailboxes) ? state.mailboxes : []).map((value: any) => {
      return (
        <Chip
          key={ value.path }
          label={ `${value.name}` }
          onClick={ () => state.setCurrentMailbox(value.path) }
          className="mailboxChip"
          color={ state.currentMailbox === value.path ? "secondary" : "primary" }
        />
      );
    })}
  </List>
);

export default MailboxList;
